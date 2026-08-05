import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";

export default function HomeScreen() {
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [medications, setMedications] = useState([]);

  useEffect(() => {
    loadMedications();
  }, []);

  async function loadMedications() {
    try {
      const data = await AsyncStorage.getItem("medications");

      if (data !== null) {
        setMedications(JSON.parse(data));
      }
    } catch (error) {
      console.log(error);
    }
  }

  async function saveMedications(data) {
    try {
      await AsyncStorage.setItem(
        "medications",
        JSON.stringify(data)
      );
    } catch (error) {
      console.log(error);
    }
  }

  function addMedication() {
    if (!name || !dosage || !time) {
      Alert.alert("Error", "Please fill in all fields.");
      return;
    }

    const newMedication = {
      id: Date.now().toString(),
      name,
      dosage,
      time,
      taken: false,
    };

    const updated = [...medications, newMedication];

    setMedications(updated);
    saveMedications(updated);

    setName("");
    setDosage("");
    setTime("");
  }

  function markAsTaken(id) {
    const updated = medications.map((med) =>
      med.id === id
        ? { ...med, taken: true }
        : med
    );

    setMedications(updated);
    saveMedications(updated);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medication Reminder</Text>

      <TextInput
        style={styles.input}
        placeholder="Medication Name"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Dosage (e.g. 2 Tablets)"
        value={dosage}
        onChangeText={setDosage}
      />

      <TextInput
        style={styles.input}
        placeholder="Reminder Time (e.g. 8:00 AM)"
        value={time}
        onChangeText={setTime}
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={addMedication}
      >
        <Text style={styles.buttonText}>
          Add Medication
        </Text>
      </TouchableOpacity>

      <FlatList
        data={medications}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            No medications added yet.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.name}
            </Text>

            <Text>Dosage: {item.dosage}</Text>

            <Text>Reminder: {item.time}</Text>

            <Text
              style={[
                styles.status,
                {
                  color: item.taken
                    ? "green"
                    : "red",
                },
              ]}
            >
              {item.taken
                ? "Taken"
                : "Not Taken"}
            </Text>

            {!item.taken && (
              <TouchableOpacity
                style={styles.takeButton}
                onPress={() =>
                  markAsTaken(item.id)
                }
              >
                <Text style={styles.buttonText}>
                  Mark as Taken
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#f5f5f5",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },

  addButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 16,
  },

  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: 20,
    fontSize: 16,
  },

  card: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },

  status: {
    marginTop: 8,
    fontWeight: "bold",
  },

  takeButton: {
    backgroundColor: "green",
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
  },
});