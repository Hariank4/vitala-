#include <Wire.h>
#include "MAX30100_PulseOximeter.h"
#include "BLEDevice.h"
#include "BLEServer.h"
#include "BLEUtils.h"
#include "BLE2902.h"

#define REPORTING_PERIOD_MS 1000
#define ECG_PIN 34
#define THRESHOLD 2.0

PulseOximeter pox;
float ecgValue;
unsigned long lastReportTime = 0;
unsigned long lastDataTime = 0;

BLECharacteristic *pCharacteristic;
bool deviceConnected = false;

#define SERVICE_UUID        "91bad492-b950-4226-aa2b-4ede9fa42f59"
#define CHARACTERISTIC_UUID "cba1d466-344c-4be3-ab3f-189f80dd7518"

class MyServerCallbacks : public BLEServerCallbacks {
  void onConnect(BLEServer* pServer) {
    deviceConnected = true;
    Serial.println("✅ BLE device connected");
  }

  void onDisconnect(BLEServer* pServer) {
    deviceConnected = false;
    Serial.println("⚠️ BLE device disconnected. Restarting advertising...");
    pServer->startAdvertising(); // Restart advertising
  }
};

void onPulseOximeterUpdate() {
  // Required for PulseOximeter library callbacks
}

void setup() {
  Serial.begin(115200);

  // 🧠 Start I2C explicitly with SDA = 21, SCL = 22
  Wire.begin(21, 22);

  // 🫀 ECG setup
  pinMode(ECG_PIN, INPUT);
  analogReadResolution(12);  // 12-bit ADC (0–4095)

  // ❤️ Initialize MAX30100
  if (!pox.begin()) {
    Serial.println("❌ MAX30100 init failed! Check sensor connection.");
    while (1);
  }
  pox.setIRLedCurrent(MAX30100_LED_CURR_7_6MA);
  pox.setOnBeatDetectedCallback(onPulseOximeterUpdate);
  Serial.println("✅ MAX30100 initialized.");

  // 📡 Initialize BLE
  BLEDevice::init("Vitalè");
  BLEServer *pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);
  pCharacteristic = pService->createCharacteristic(
                      CHARACTERISTIC_UUID,
                      BLECharacteristic::PROPERTY_NOTIFY
                    );
  pCharacteristic->addDescriptor(new BLE2902());

  pService->start();
  pServer->getAdvertising()->start();
  Serial.println("📶 BLE service started, advertising...");

  lastReportTime = millis();
  lastDataTime = millis();
}

void loop() {
  pox.update();  // Update PulseOximeter readings

  // ⚡ Read ECG as voltage
  ecgValue = analogRead(ECG_PIN) * (3.3 / 4095.0);

  if (millis() - lastReportTime > REPORTING_PERIOD_MS) {
    lastReportTime = millis();
    float hr = pox.getHeartRate();
    float spo2 = pox.getSpO2();

    // 🧠 Risk calculation
    int riskLevel = 0;
    if (hr < 50 || hr > 120) riskLevel++;
    if (spo2 < 95) riskLevel++;
    if (ecgValue > THRESHOLD) riskLevel++;

    String riskMsg = (riskLevel == 0) ? "Normal" :
                     (riskLevel == 1) ? "Mild Risk" :
                     (riskLevel == 2) ? "Moderate Risk" : "High Risk";

    // 📨 Final BLE data string
    String dataString = "HR:" + String(hr, 1) +
                        ",SpO2:" + String(spo2, 1) +
                        ",ECG:" + String(ecgValue, 2) +
                        ",Risk:" + riskMsg;

    Serial.println("📤 " + dataString);

    if (deviceConnected) {
      pCharacteristic->setValue(dataString.c_str());
      pCharacteristic->notify();
    }

    lastDataTime = millis(); // Data sent
  }

  // ⏱ Auto-stop warning if no data for 10 sec
  if (millis() - lastDataTime > 10000) {
    Serial.println("⚠️ No data for 10s. Check sensors or power.");
    lastDataTime = millis(); // Prevent spam
  }

  delay(50); // Small delay for sensor stability
}
