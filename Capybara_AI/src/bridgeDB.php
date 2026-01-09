<?php
    include_once(__DIR__ . "/../../connection.php");
    header("Content-Type: application/json");
    session_start();

    if (isset($_SESSION["username"])) {
        $current_user = $_SESSION["username"];
    } else {
        $_SESSION["health_data"] = "";
    }

    $get_user_folder = "SELECT * FROM Data WHERE username = '{$current_user}'";
    $get_user_folder_result = mysqli_query($conn, $get_user_folder);
    $user_folder_path = mysqli_fetch_assoc($get_user_folder_result)["data"];  // Can be used anywhere

    $health_data = "../../{$user_folder_path}/healthData.txt";
    if (file_exists($health_data)) $_SESSION["health_data"] = file_get_contents($health_data);
    else $_SESSION["health_data"] = "";

    if (isset($_GET["action"]) && $_GET["action"] == "get_health_data") {
        echo json_encode($_SESSION["health_data"]);
    }

    $history_path = "../../{$user_folder_path}/History";
    if (isset($_GET["action"]) && $_GET["action"] == "get_history_path") {
        if (file_exists($history_path)) echo json_encode($history_path);
        else echo json_encode("");
    }

    if (isset($_GET["action"]) && $_GET["action"] == "load_chat_history") {
        $file_name = $_GET["fileName"];
        $file_path = "../../{$user_folder_path}/History/Chat/{$file_name}.json";

        if (file_exists($file_path)) echo file_get_contents($file_path);  // File is already JSON, no need to encode
        else echo json_encode("failed");
    }

    if (isset($_GET["action"]) && $_GET["action"] == "load_interactive_history") {
        $file_name = $_GET["fileName"];
        $file_path = "../../{$user_folder_path}/History/Interactive/{$file_name}.json";

        if (file_exists($file_path)) echo file_get_contents($file_path);  // File is already JSON, no need to encode
        else echo json_encode("failed");
    }

    if (isset($_GET["action"]) && $_GET["action"] == "load_points_history") {
        $file_name = $_GET["fileName"];
        $file_path = "../../{$user_folder_path}/History/Points/{$file_name}.json";

        if (file_exists($file_path)) echo file_get_contents($file_path);  // File is already JSON, no need to encode
        else echo json_encode("failed");
    }

    if (isset($_GET["action"]) && $_GET["action"] == "get_full_history_list") {
        $Chat_path = "../../{$user_folder_path}/History/Chat";
        $Interactive_path = "../../{$user_folder_path}/History/Interactive";

        if (file_exists($Chat_path) && file_exists($Interactive_path)) {
            $Chat_list = scandir($Chat_path, SCANDIR_SORT_DESCENDING);
            $Interactive_list = scandir($Interactive_path, SCANDIR_SORT_DESCENDING);

            $full_list = array_merge($Chat_list, $Interactive_list);
            echo json_encode($full_list);
        } else {
            echo json_encode([]);
        }
    }
    
    $json_data = file_get_contents("php://input");  // Read the raw POST data from the input stream
    $data = json_decode($json_data, true);  // Decode the JSON into a PHP associative array

    if (isset($data["action"]) && $data["action"] == "update_history_file_Chat") {
        $history_data = $data["chatHistory"];

        $file_name = $data["fileName"];
        $file_path = "../../{$user_folder_path}/History/Chat/{$file_name}.json";

        $formatted_json = json_encode($history_data, JSON_PRETTY_PRINT);
        $result = file_put_contents($file_path, $formatted_json);

        if ($result) echo json_encode("success");
        else echo json_encode("failed");
    }

    if (isset($data["action"]) && $data["action"] == "update_history_file_Interactive") {
        $history_data = $data["chatHistory"];

        $file_name = $data["fileName"];
        $file_path = "../../{$user_folder_path}/History/Interactive/{$file_name}.json";

        $formatted_json = json_encode($history_data, JSON_PRETTY_PRINT);
        $result = file_put_contents($file_path, $formatted_json);

        if ($result) echo json_encode("success");
        else echo json_encode("failed");
    }

    if (isset($data["action"]) && $data["action"] == "delete_chat") {
        $file_name = $data["fileName"];
        $file_path = "../../{$user_folder_path}/History/Chat/{$file_name}.json";
        if (file_exists($file_path)) unlink($file_path);
    }

    if (isset($data["action"]) && $data["action"] == "delete_interactive") {
        $file_name = $data["fileName"];
        $file_path = "../../{$user_folder_path}/History/Interactive/{$file_name}.json";
        if (file_exists($file_path)) unlink($file_path);
    }

    if (isset($data["action"]) && $data["action"] == "delete_points") {
        $file_name = $data["fileName"];
        $file_path = "../../{$user_folder_path}/History/Points/{$file_name}.json";
        if (file_exists($file_path)) unlink($file_path);
    }

    if (isset($data["action"]) && $data["action"] == "name_history") {  // update displayed name with user's first query
        $username = $_SESSION["username"];
        $displayed_name = $data["first_query"];
        $true_file_name = $data["fileName"];

        $sql_insert = "INSERT INTO `History`(`username`, `displayed_name`, `true_time_name`) VALUES ('{$username}', '{$displayed_name}', '{$true_file_name}')";
        $result = mysqli_query($conn, $sql_insert);
    }

    if (isset($data["action"]) && $data["action"] == "update_history_time") {  // update history time
        $username = $_SESSION["username"];
        $displayed_name = $data["displayedName"];
        $true_file_name = $data["fileName"];
        $timestamp = $data["timestamp"];
        
        $sql_update = "UPDATE `History` SET `true_time_name`='{$timestamp}' WHERE username = '{$username}' AND displayed_name = '{$displayed_name}' AND true_time_name = '{$true_file_name}'";
        $result = mysqli_query($conn, $sql_update);
    }

    // Clear redundant database
    if (isset($data["action"]) && $data["action"] == "clear_redundant_db") {
        $username = $_SESSION["username"];
        $full_list = $data["full_list"];  // Already decoded as PHP array from json_decode above
        
        $sql_select = "SELECT * FROM `History` WHERE username = '{$username}'";
        $result = mysqli_query($conn, $sql_select);

        while ($row = mysqli_fetch_assoc($result)) {
            $file_name = $row["true_time_name"];
            $full_file_name = $file_name . ".json";

            if (!in_array($full_file_name, $full_list)) {
                $sql_delete = "DELETE FROM `History` WHERE username = '{$username}' AND true_time_name = '{$file_name}'";
                mysqli_query($conn, $sql_delete);
            }
        }
    }

    if (isset($data["action"]) && $data["action"] == "update_point_data") {
        $fileName = $data["fileName"];
        $pointCollection = $data["pointCollection"];  // Already decoded as PHP array from json_decode above
        
        $file_path = "../../{$user_folder_path}/History/Points/{$fileName}.json";
        
        $formatted_json = json_encode($pointCollection, JSON_PRETTY_PRINT);
        $result = file_put_contents($file_path, $formatted_json);

        if ($result) echo json_encode("success");
        else echo json_encode("failed");
    }
?>