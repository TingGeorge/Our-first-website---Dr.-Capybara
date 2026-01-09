<?php
    // Database Connection Configuration
    // Copy this file to connection.php and fill in your actual database credentials
    
    $host = "localhost";           // Your database host
    $username = "your_username";   // Your database username
    $password = "your_password";   // Your database password
    $database = "your_database";   // Your database name

    // For XAMPP on Mac, you may need to specify the socket path:
    // $socket = "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";
    // $conn = mysqli_connect($host, $username, $password, $database, null, $socket);
    
    $conn = mysqli_connect($host, $username, $password, $database);

    if (!$conn) {
        echo "Fail to connect database: " . mysqli_connect_error();
        exit();
    }
?>
