<?php
     include("../connection.php");
     session_start();
?>
<?php

     $username = $_SESSION["username"];
     $fileName = "../Unified_User_Data/" . $username . "/healthData.txt";

     if(file_exists($fileName)){
          $content = file_get_contents($fileName);
          $data = preg_split("/(?<=>)\s*\n/", $content);
          $final_data = array_map("strip_tags", $data);

          $disease = ["Asthma", "Stroke", "Cancer", "Diabetes", "Hypertension", "Heart_Disease", "Allergy", "Epilepsy"];
          $user_history_string = $final_data[5]; 
          $user_history_array = array_map("trim",explode(",", $user_history_string));

          $final_disease = [];
          for ($i = 0; $i < count($disease); $i++){
               $final_disease[] = in_array($disease[$i], $user_history_array);
          }

          $other_info = $final_data[6];
     }
?>

<!DOCTYPE html>

<head>
     <meta charset="UTF-8">
     <meta name="viewport" content="width=device-width, initial-scale=1.0">
     <title>Dr.Capybara medical_data</title>
     <link href="medical_data.css" rel="stylesheet">

     <!--Google Fonts-->
     <link rel="preconnect" href="https://fonts.googleapis.com">
     <link rel="preconnect" href="https://fonts.gstatic.com">
     <link href="https://fonts.googleapis.com/css2?family=Noto+Serif:ital,wght@0,100..900;1,100..900&family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap" rel="stylesheet">
</head>

<body>
     <header>
          <div class="logo">
               <img src="../photo/Dr.png" alt="Dr.Capypara">
               <h1>Dr. Capybara</h1>
          </div>
          <div class="button">
               <input type="submit" value="Save" class="button_1" form="medical_form" onclick="return info_check()">
               <input type="button" value="Cancel" class="button_2" onclick="window.location.href = '../Capybara_AI/Capybara_AI.html'">
          </div>
     </header>
     <main>
          <div class="info">
               <form id="medical_form" action="data.php" method="post" autocomplete="off">
                    <div class="info_logo">
                         <img src="../photo/Dr.png" alt="Dr.Capypara">
                         <div class="sen">
                              <b>Your Information</b>
                              <h3>We would appreciate it if you could provide further details.</h3>
                         </div>
                    </div>
                    <br>
                    <div class="info_input">
                         <div class="part3">
                              <div class="part1">
                                   <div class="name">
                                        <label for="name">Name:</label>
                                        <input type="text" value="<?php echo $final_data[0]?>" id="name" name="name" placeholder="Enter full name">
                                   </div>
                                   <div class="blood">
                                        <label for="blood">Blood:</label>
                                        <select name="blood">
                                             <option value="A" <?php echo $blood_A = ($final_data[2] == "A") ? "selected" : "";?>>A</option>
                                             <option value="B" <?php echo $blood_B = ($final_data[2] == "B") ? "selected" : "";?>>B</option>
                                             <option value="AB" <?php echo $blood_AB = ($final_data[2] == "AB") ? "selected" : "";?>>AB</option>
                                             <option value="O" <?php echo $blood_O = ($final_data[2] == "O") ? "selected" : "";?>>O</option>
                                             <option value="other" <?php echo $blood_other = ($final_data[2] == "other") ? "selected" : "";?>>other</option>
                                        </select>
                                   </div>
                              </div>
                              <div class="part2">
                                   <div class="height">
                                        <label for="height">Height:</label>
                                        <input type="text" value="<?php echo $final_data[3]?>" id="height" name="height" placeholder="cm">
                                   </div>
                                   <div class="weight">
                                        <label for="weight">Weight:</label>
                                        <input type="text" value="<?php echo $final_data[4]?>" id="weight" name="weight" placeholder="kg">
                                   </div>
                              </div>
                         </div>
                    </div>
                    <div class="medical_history">
                         <div class="sex">
                              Sex:
                              <span class="sex_opt">
                                   <input type="radio" value="male" id="male" name="sex" <?php echo $checked_male = ($final_data[1] == "male") ? "checked" : "";?>>
                                   <label for="male" id="la_male">Male</label>
                              </span>
                              <span class="sex_opt">
                                   <input type="radio" value="female" id="female" name="sex" <?php echo $checked_female = ($final_data[1] == "female") ? "checked" : "";?>>
                                   <label for="female" id="la_female">Female</label>
                              </span>
                         </div>
                         <hr>
                         <div class="disease">
                              Medical History:
                              <div class="part1_1">
                                   <div class="Asthma">
                                        <input type="checkbox" value="Asthma" id="Asthma" name="Asthma" <?php echo $checked_Asthma = ($final_disease[0] == true) ? "checked" : "";?>>
                                        <label for="Asthma">Asthma</label>
                                   </div>
                                   <div class="Stroke">
                                        <input type="checkbox" value="Stroke" id="Stroke" name="Stroke" <?php echo $checked_Stroke = ($final_disease[1] == true) ? "checked" : "";?>>
                                        <label for="Stroke">Stroke</label>
                                   </div>
                                   <div class="Cancer">
                                        <input type="checkbox" value="Cancer" id="Cancer" name="Cancer" <?php echo $checked_Cancer = ($final_disease[2] == true) ? "checked" : "";?>>
                                        <label for="Cancer">Cancer</label>
                                   </div>
                                   <div class="Diabetes">
                                        <input type="checkbox" value="Diabetes" id="Diabetes" name="Diabetes" <?php echo $checked_Diabetes = ($final_disease[3] == true) ? "checked" : "";?>>
                                        <label for="Diabetes">Diabetes</label>
                                   </div>
                              </div>
                              <div class="part1_2">
                                   <div class="Hypertension">
                                        <input type="checkbox" value="Hypertension" id="Hypertension" name="Hypertension" <?php echo $checked_Hypertension = ($final_disease[4] == true) ? "checked" : "";?>>
                                        <label for="Hypertension">Hypertension</label>
                                   </div>
                                   <div class="Heart_Disease">
                                        <input type="checkbox" value="Heart_Disease" id="Heart_Disease" name="Heart Disease" <?php echo $checked_Heart_Disease = ($final_disease[5] == true) ? "checked" : "";?>>
                                        <label for="Heart_Disease">Heart Disease</label>
                                   </div>
                                   <div class="Allergy">
                                        <input type="checkbox" value="Allergy" id="Allergy" name="Allergy" <?php echo $checked_Allergy = ($final_disease[6] == true) ? "checked" : "";?>>
                                        <label for="Allergy">Allergy</label>
                                   </div>
                                   <div class="Epilepsy">
                                        <input type="checkbox" value="Epilepsy" id="Epilepsy" name="Epilepsy" <?php echo $checked_Epilepsy = ($final_disease[7] == true) ? "checked" : "";?>>
                                        <label for="Epilepsy">Epilepsy</label>
                                   </div>
                              </div>
                              <textarea name="other" placeholder="more about you"><?php echo $other_info;?></textarea>
                         </div>
                    </div>
               </form>
          </div>
     </main>
     <aside>
          <div class="img" id="big_capy"><img src="../photo/paper_capybara.png"></div>
     </aside>

     <!--彈跳視窗-->
     <!--個資寫成功-->
     <div class="change_OK">
          <h3>Data updated successfully</h3>
          <button class="close">OK</button>
     </div>

     <!--個資寫失敗-->
     <div class="change_fail">
          <h3>Update failed</h3>
          <button class="close">OK</button>
     </div>

     <div class="modal-overlay"></div>
     <div class="error"></div>

     <script src="medical_data.js"></script>

</body>
</html>