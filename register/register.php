<?php
    include_once("../connection.php");
    session_start();
?>
<?php

    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

    $username = isset($_POST["Username"]) ? trim($_POST["Username"]) : "";
    $password = isset($_POST["Password"]) ? $_POST["Password"] : "";

    if ($username == "" || $password == ""){
        header("Location: register.html?result=empty");
        exit();
    } 
    else{
        $hashed_password = password_hash($password, PASSWORD_DEFAULT);
        $sql = "INSERT INTO User (username, password) VALUES (?, ?)";
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "ss", $username, $hashed_password);

        try{
            mysqli_stmt_execute($stmt); 

            /*登入成功*/
            $_SESSION["username"] = $username;
            header("Location: register.html?result=success");
            exit();
        }
        catch(mysqli_sql_exception $e){//資料庫問題
            /*重複註冊*/
            if ($e->getCode() === 1062){
                header("Location: register.html?result=duplicate");
            }
            /*其他原因*/
            else{
                header("Location: register.html?result=error");
            }
        }
        catch (Exception $e){//非資料庫問題
            error_log("General Error: " . $e->getMessage());
            header("Location: register.html?result=error");
        }
        finally{
            mysqli_stmt_close($stmt);
        }
    }
    mysqli_close($conn);
?>
