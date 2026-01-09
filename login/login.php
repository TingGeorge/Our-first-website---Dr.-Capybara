<?php
    include("../connection.php");
    session_start();
?>
<?php

    $username = isset($_POST["Username"]) ? trim($_POST["Username"]) : "";
    $password = isset($_POST["Password"]) ? $_POST["Password"] : "";

    $sql = "SELECT password FROM User WHERE username = ?";
    $stmt = mysqli_prepare($conn, $sql);

    mysqli_stmt_bind_param($stmt, "s", $username);
    mysqli_stmt_execute($stmt);

    $result = mysqli_stmt_get_result($stmt);

    if(mysqli_num_rows($result) === 1){
        $row = mysqli_fetch_assoc($result);

        if(password_verify($password, $row['password'])){/*密碼正確*/

            header("Location: login.html?ans=success");

            $_SESSION['username'] = $username;
            $_SESSION['password'] = $password;
        }
        else{/*密碼錯誤*/
            header("Location: login.html?ans=error");
        }
    }
    else{/*用戶不存在*/
        header("Location: login.html?ans=undefind");
    }
    mysqli_stmt_close($stmt);
    mysqli_close($row);
?>
