import AsyncStorage from "@react-native-async-storage/async-storage";
import {
    CameraType,
    CameraView,
    FlashMode,
    useCameraPermissions,
} from "expo-camera";
import { useEffect, useRef, useState } from "react";
import { Button, Image, StyleSheet, Text, View } from "react-native";

export default function App() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photo, setPhoto] = useState<string | null>(null);
  const [type, setType] = useState<CameraType>("back");
  const [flash, setFlash] = useState<FlashMode>("off");
  const [fecha, setFecha] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    (async () => {
      const savedPhoto = await AsyncStorage.getItem("ultimaFoto");
      if (savedPhoto) setPhoto(savedPhoto);
    })();
  }, []);

  const takePicture = async () => {
    if (cameraRef.current) {
      const data = await cameraRef.current.takePictureAsync();
      if (data) {
        setPhoto(data.uri);
        setFecha(new Date().toLocaleString());
        await AsyncStorage.setItem("ultimaFoto", data.uri);
      }
    }
  };

  if (!permission) return <Text>Solicitando permiso...</Text>;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text>Permiso denegado</Text>
        <Button title="Dar permiso" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!photo ? (
        <CameraView
          style={styles.camera}
          ref={cameraRef}
          facing={type}
          flash={flash}
        />
      ) : (
        <Image source={{ uri: photo }} style={styles.camera} />
      )}
      {fecha && <Text style={styles.fecha}>{fecha}</Text>}
      <Button
        title={photo ? "Volver a cámara" : "Tomar foto"}
        onPress={() => (photo ? setPhoto(null) : takePicture())}
      />
      <Button
        title="Cambiar cámara"
        onPress={() => setType(type === "back" ? "front" : "back")}
      />
      <Button
        title={flash === "off" ? "Flash: OFF" : "Flash: ON"}
        onPress={() => setFlash(flash === "off" ? "on" : "off")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  camera: {
    flex: 1,
  },
  fecha: {
    textAlign: "center",
    padding: 6,
    fontSize: 13,
  },
});
