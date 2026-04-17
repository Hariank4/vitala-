#include <Wire.h>
#include "MAX30100_PulseOximeter.h"

#define REPORTING_PERIOD_MS     1000

PulseOximeter pox;
unsigned long lastReportTime = 0;

// ECG analog pin
const int ecgPin = A0;

// User variables
int age;
String gender;
float weight, height, bmi;
int alcohol, sugar, smoking;

// Sensor data
float heartRate = 0;
float spo2 = 0;
int ecgVal = 0;

void onBeatDetected() {
  Serial.println("♥ Beat detected");
}

// Input via serial
int getIntInput(String prompt) {
  Serial.println(prompt);
  while (!Serial.available()) {}
  return Serial.parseInt();
}

String getStringInput(String prompt) {
  Serial.println(prompt);
  while (!Serial.available()) {}
  return Serial.readStringUntil('\n');
}

// Dataset-based logic
String evaluateRisk(float bmi, int smoking, int alcohol) {
  if (bmi > 30 || bmi < 16) {
    return "High";
  } else if (smoking == 1 && alcohol == 1) {
    return "High";
  } else if ((bmi >= 25 && bmi <= 30) && (smoking == 1 || alcohol == 1)) {
    return "Moderate";
  } else if ((bmi >= 18.5 && bmi <= 24.9) && smoking == 0 && alcohol == 0) {
    return "Low";
  } else {
    return "Moderate";
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(ecgPin, INPUT);
  delay(3000);

  Serial.println("Initializing sensors...");
  if (!pox.begin()) {
    Serial.println("❌ MAX30100 INIT FAILED. Check wiring.");
    while (1);
  } else {
    Serial.println("✅ MAX30100 ready.");
  }

  pox.setIRLedCurrent(MAX30100_LED_CURR_7_6MA);
  pox.setOnBeatDetectedCallback(onBeatDetected);

  // --- Get user inputs ---
  age = getIntInput("Enter Age:");
  gender = getStringInput("Enter Gender (Male/Female):");
  weight = getIntInput("Enter Weight (kg):");
  height = getIntInput("Enter Height (cm):");

  float height_m = height / 100.0;
  bmi = weight / (height_m * height_m);

  Serial.print("📊 BMI: ");
  Serial.println(bmi);

  alcohol = getIntInput("Do you consume alcohol? (0 = No, 1 = Yes):");
  sugar = getIntInput("Do you consume sugar regularly? (0 = No, 1 = Yes):");
  smoking = getIntInput("Do you smoke? (0 = No, 1 = Yes):");

  Serial.println("📡 Starting sensor readings...");
}

void loop() {
  pox.update();

  if (millis() - lastReportTime > REPORTING_PERIOD_MS) {
    heartRate = pox.getHeartRate();
    spo2 = pox.getSpO2();
    ecgVal = analogRead(ecgPin); // raw ECG

    // Show sensor data
    Serial.print("❤️ Heart Rate: ");
    Serial.print(heartRate);
    Serial.print(" bpm | O₂: ");
    Serial.print(spo2);
    Serial.print("% | ECG: ");
    Serial.println(ecgVal);

    // Health Logic
    bool emergencyFlag = false;
    if (heartRate > 100 || heartRate < 50) emergencyFlag = true;
    if (spo2 < 90) emergencyFlag = true;
    if (ecgVal > 800 || ecgVal < 200) emergencyFlag = true;

    String risk = evaluateRisk(bmi, smoking, alcohol);

    Serial.print("🧠 Dataset-Based Risk Level: ");
    Serial.println(risk);

    if (emergencyFlag || risk == "High") {
      Serial.println("⚠️ RISK: Possible heart health concern detected. Consult a cardiologist immediately.");
    } else if (risk == "Moderate") {
      Serial.println("⚠️ NOTE: Moderate risk. Maintain healthy habits and monitor regularly.");
    } else {
      Serial.println("✅ GOOD: You're currently at low risk. Stay consistent and healthy!");
    }

    Serial.println("---------------------------------------------------");
    delay(5000);  // Delay before next reading
    lastReportTime = millis();
  }
}

