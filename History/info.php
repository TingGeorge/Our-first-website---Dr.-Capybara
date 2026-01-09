<?php
    include_once("../connection.php");
    include("../Capybara_AI/src/bridgeDB.php");

    $dir_path = "../{$user_folder_path}/History";

    $Chat_path = "{$dir_path}/Chat";
    $Interactive_path = "{$dir_path}/Interactive";
    $Points_path = "{$dir_path}/Points";

    if (isset($_GET["action"]) && $_GET["action"] == "get_Chat_list") {
        if (file_exists($Chat_path)) echo json_encode(scandir($Chat_path, SCANDIR_SORT_DESCENDING));
        else echo json_encode([]);
    }

    if (isset($_GET["action"]) && $_GET["action"] == "get_Interactive_list") {
        if (file_exists($Interactive_path)) echo json_encode(scandir($Interactive_path, SCANDIR_SORT_DESCENDING));
        else echo json_encode([]);
    }

    if (isset($_GET["action"]) && $_GET["action"] == "get_displayed_name") {
        $file_name = $_GET["fileName"];

        $sql_query = "SELECT * FROM `History` WHERE username = '{$_SESSION["username"]}' AND true_time_name = '{$file_name}'";
        $result = mysqli_query($conn, $sql_query);

        if (mysqli_num_rows($result) == 1) {
            $row = mysqli_fetch_assoc($result);
            echo json_encode([
                "displayed_name" => $row["displayed_name"]
            ]);
        } else if (mysqli_num_rows($result) > 1) {
            echo json_encode([
                "displayed_name" => "too many names are same"
            ]);
        } else {
            // Fallback: Try to read the first user message from the JSON file
            $chat_file = "{$Chat_path}/{$file_name}.json";
            $interactive_file = "{$Interactive_path}/{$file_name}.json";
            
            $fallback_name = null;
            
            if (file_exists($chat_file)) {
                $content = file_get_contents($chat_file);
                $history = json_decode($content, true);
                // Find first user message (skip system prompt at index 0)
                if (is_array($history) && isset($history[1]) && $history[1]["role"] === "user") {
                    $fallback_name = $history[1]["content"];
                }
            } else if (file_exists($interactive_file)) {
                $content = file_get_contents($interactive_file);
                $history = json_decode($content, true);
                // Find first user message (skip system prompt at index 0)
                if (is_array($history) && isset($history[1]) && $history[1]["role"] === "user") {
                    $fallback_name = $history[1]["content"];
                }
            }
            
            if ($fallback_name !== null) {
                // Truncate if too long
                if (strlen($fallback_name) > 150) {
                    $fallback_name = substr($fallback_name, 0, 150) . "...";
                }
                echo json_encode([
                    "displayed_name" => $fallback_name
                ]);
            } else {
                echo json_encode([
                    "displayed_name" => "No data"
                ]);
            }
        }
    }

    $json_data = file_get_contents("php://input");
    $data = json_decode($json_data, true);

    if (isset($data["action"]) && $data["action"] == "delete_chat") {
        $file_name = $data["fileName"];
        $file_path = "{$Chat_path}/{$file_name}.json";

        if (file_exists($file_path)) unlink($file_path);
        else echo "failed";
    }

    if (isset($data["action"]) && $data["action"] == "delete_interactive") {
        $file_name = $data["fileName"];
        $file_path = "{$Interactive_path}/{$file_name}.json";

        if (file_exists($file_path)) unlink($file_path);
        else echo "failed";
    }

    if (isset($data["action"]) && $data["action"] == "delete_points") {
        $file_name = $data["fileName"];
        $file_path = "{$Points_path}/{$file_name}.json";

        if (file_exists($file_path)) unlink($file_path);
        else echo "failed";
    }

    if (isset($data["action"]) && $data["action"] == "delete_db") {
        $username = $_SESSION["username"];
        $displayed_name = $data["displayedName"];
        $file_name = $data["fileName"];

        $delete_sql = "DELETE FROM `History` WHERE username = '{$username}' AND displayed_name = '{$displayed_name}' AND true_time_name = '{$file_name}'";
        $result = mysqli_query($conn, $delete_sql);
    }
?>