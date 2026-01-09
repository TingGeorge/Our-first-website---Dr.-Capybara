<?php
    include("../connection.php");
    session_start();
?>
<?php

    //基本資料
    $name = isset($_POST["name"]) ? trim($_POST["name"]) : "";
    $sex = isset($_POST["sex"]) ? trim($_POST["sex"]) : "No Data";
    $blood = isset($_POST["blood"]) ? $_POST["blood"] : "";
    $height = isset($_POST["height"]) ? $_POST["height"] : "";
    $weight = isset($_POST["weight"]) ? $_POST["weight"] : "";

    //病史
    $medical_history = [];
    $disease = ["Asthma", "Stroke", "Cancer", "Diabetes", "Hypertension", "Heart_Disease", "Allergy", "Epilepsy"];
    foreach($disease as $disease){
        if(isset($_POST[$disease])){
            $medical_history[] = $disease;
        }
    }
    $other = isset($_POST["other"]) ? trim($_POST["other"]) : "";
    $medical_history_string = implode(", ", $medical_history);

    //設定檔名
    $username = $_SESSION["username"];
    $dire = "Unified_User_Data/" . $username;
    $folderName = "../Unified_User_Data/" . $username;
    $subFolderName = "../Unified_User_Data/" . $username . "/History";
    $triFolderName = "../Unified_User_Data/" . $username . "/History/Chat";
    $forFolderName = "../Unified_User_Data/" . $username . "/History/Interactive";
    $fifFolderName = "../Unified_User_Data/" . $username . "/History/Points";
    $fileName = "../Unified_User_Data/" . $username . "/healthData.txt";
    if (!file_exists($folderName)){
        mkdir($folderName, 0777, true);
        mkdir($subFolderName, 0777, true);
        mkdir($triFolderName, 0777, true);
        mkdir($forFolderName, 0777, true);
        mkdir($fifFolderName, 0777, true);
    }
    //檔案內容
    $content = "<name>{$name}</name>\n";
    $content .= "<sex>{$sex}</sex>\n";
    $content .= "<blood_type>{$blood}</blood_type>\n";
    $content .= "<height_cm>{$height}</height_cm>\n";
    $content .= "<weight_kg>{$weight}</weight_kg>\n";
    $content .= "<medical_history>{$medical_history_string}</medical_history>\n";
    $content .= "<other>{$other}</other>\n";
    
    
    //寫入檔案
    if(file_put_contents($fileName, $content)){
        header("Location: register.html?finish=OK");
    }
    else{
        header("Location: register.html?finish=fail");
    }

    $sql = "INSERT INTO data (username, data) VALUES ('{$username}', '{$dire}')";
    mysqli_query($conn, $sql);
    mysqli_close($conn);
?>