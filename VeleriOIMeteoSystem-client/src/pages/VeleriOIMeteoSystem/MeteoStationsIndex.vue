<template>
  <div class="q-pa-lg row justify-center">
    <div class="col" style="max-width: 900px">
      <div class="q-pb-md">
        <q-btn color="primary" label="Add meteo station" @click="onNewMeteoStation" />
      </div>

      <q-list bordered v-if="isMounted">
        <div v-for="(station, index) in meteoStations" :key="station.UIDMeteoStation">
          <q-expansion-item
            group="meteoStations"
            :label="station.name"
            :default-opened="index === 0"
            header-class="bg-grey-3 text-bold"
            dense
          >
            <q-card shadow-2>
              <q-card-actions align="right">
                <q-btn dense color="primary" icon="edit" @click="onUpdateMeteoStation(station)" />
                <q-btn dense color="primary" icon="delete" @click="onDeleteMeteoStation(station)" />
              </q-card-actions>
              <q-separator />

              <q-card-section>
                <div class="row q-col-gutter-md">
                  <div class="col-12 col-md-6">
                    <q-input readonly dense label="Name" v-model="station.name" />
                    <q-input readonly dense label="Description" v-model="station.description" />
                    <div class="row q-col-gutter-sm">
                      <div class="col">
                        <q-input readonly dense label="Latitude" v-model="station.geoLocation._lat" />
                      </div>
                      <div class="col">
                        <q-input readonly dense label="Longitude" v-model="station.geoLocation._long" />
                      </div>
                    </div>
                    <q-input readonly dense label="Station ID" v-model="station.IDMeteoStation" />
                  </div>

                  <div class="col-12 col-md-6 text-center">
                    <div class="q-pa-xs q-mx-auto" style="width: 200px; height: 200px; border: 1px solid #ccc">
                      <q-img v-if="station.imageURL" :src="station.imageURL" :ratio="1" />
                      <div v-else class="flex flex-center full-height text-grey">No Image</div>
                    </div>
                    <q-btn
                      v-if="!station.imageURL"
                      flat color="primary"
                      label="Add Image"
                      icon="cloud_upload"
                      @click="triggerFileInput(station)"
                    />
                    <q-btn
                      v-else
                      flat color="negative"
                      label="Remove"
                      icon="delete"
                      @click="removeImage(station)"
                    />
                  </div>
                </div>
              </q-card-section>

              <q-card-section>
                <div class="text-bold q-mb-sm">Sensors at this station</div>
                <q-btn color="secondary" size="sm" label="Add sensor to station" @click="onNewMeteoStationSensor(station)" class="q-mb-sm" />
                
                <q-list bordered separator>
                  <q-expansion-item
                    v-for="sSensor in station.meteoStationSensors"
                    :key="sSensor.UIDMeteoStationSensor"
                    :label="sSensor.sensor ? `${sSensor.description} [${sSensor.sensor.type}]` : sSensor.description"
                    header-class="bg-blue-1"
                  >
                    <q-card>
                      <q-card-actions align="right">
                        <q-btn dense flat color="primary" icon="edit" @click="onUpdateMeteoStationSensor(station, sSensor)" />
                        <q-btn dense flat color="negative" icon="delete" @click="onDeleteMeteoStationSensor(station, sSensor)" />
                      </q-card-actions>
                      <q-card-section class="row q-col-gutter-sm">
                        <div class="col-6">
                          <q-input readonly dense label="Sensor Type" :model-value="sSensor.sensor?.type" />
                          <q-input readonly dense label="Description" v-model="sSensor.description" />
                        </div>
                        <div class="col-6">
                          <q-input readonly dense label="Limits" :model-value="`${sSensor.lowerLimit} - ${sSensor.upperLimit}`" />
                          <q-input readonly dense label="Sensor ID" v-model="sSensor.IDSensor" />
                        </div>
                      </q-card-section>
                    </q-card>
                  </q-expansion-item>
                </q-list>
              </q-card-section>
            </q-card>
          </q-expansion-item>
        </div>
      </q-list>

      <input type="file" ref="fileInput" style="display: none" @change="handleImageUpload" accept="image/*" />

      <q-dialog v-model="openMeteoStationDialog">
        <q-card style="min-width: 350px">
          <q-card-section><div class="text-h6">Meteo Station</div></q-card-section>
          <q-card-section>
            <q-input ref="Name" v-model="meteoStation.name" label="Name" :rules="[val => !!val || 'Required']" />
            <q-input v-model="meteoStation.description" label="Description" type="textarea" />
            <div class="row q-col-gutter-sm">
              <div class="col">
                <q-input ref="Lat" type="number" v-model.number="meteoStation.geoLocation._lat" label="Lat" :rules="[val => val !== null || 'Required']" />
              </div>
              <div class="col">
                <q-input ref="Long" type="number" v-model.number="meteoStation.geoLocation._long" label="Long" :rules="[val => val !== null || 'Required']" />
              </div>
            </div>
            <q-input v-model="meteoStation.IDMeteoStation" label="Internal ID" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat label="Cancel" @click="openMeteoStationDialog = false" />
            <q-btn color="primary" label="OK" @click="onOKMeteoStationDialogClick" />
          </q-card-actions>
        </q-card>
      </q-dialog>

      <q-dialog v-model="openMeteoStationSensorDialog">
        <q-card style="min-width: 350px">
          <q-card-section><div class="text-h6">Station Sensor</div></q-card-section>
          <q-card-section>
            <q-select 
              v-model="meteoStationSensor.sensor" 
              :options="sensors" 
              option-label="type" 
              label="Select Sensor Type" 
              emit-value
              map-options
            />
            <q-input v-model="meteoStationSensor.description" label="Description" />
            <div class="row q-col-gutter-sm">
              <div class="col"><q-input type="number" v-model.number="meteoStationSensor.lowerLimit" label="Lower Limit" /></div>
              <div class="col"><q-input type="number" v-model.number="meteoStationSensor.upperLimit" label="Upper Limit" /></div>
            </div>
            <q-input v-model="meteoStationSensor.IDSensor" label="Sensor Serial ID" />
          </q-card-section>
          <q-card-actions align="right">
            <q-btn flat label="Cancel" @click="openMeteoStationSensorDialog = false" />
            <q-btn color="primary" label="OK" @click="onOKMeteoStationSensorDialogClick" />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>
  </div>
</template>

<script>
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc, GeoPoint } from 'firebase/firestore';
import { db } from '../../boot/veleriOIMeteoSystemSetup.js';

export default {
  name: "MeteoStationsIndex",

  data() {
    return {
      isMounted: false,
      openMeteoStationDialog: false,
      openMeteoStationSensorDialog: false,
      meteoStations: [],
      sensors: [], // Lista svih dostupnih senzora iz baze
      
      // Model za Postaju
      meteoStation: {
        UIDMeteoStation: null,
        name: "",
        description: "",
        geoLocation: { _lat: 0, _long: 0 },
        IDMeteoStation: "",
        imageURL: null,
        meteoStationSensors: []
      },

      // Model za Senzor unutar postaje
      meteoStationSensor: {
        UIDMeteoStationSensor: null,
        sensor: null,
        description: "",
        lowerLimit: 0,
        upperLimit: 0,
        IDSensor: ""
      },
      
      currentStation: null, // Pomoćna varijabla za rad sa senzorima
    };
  },

  async mounted() {
    try {
      // 1. Dohvati sve dostupne tipove senzora za dropdown
      const sensorsSnap = await getDocs(collection(db, "sensor"));
      this.sensors = sensorsSnap.docs.map(d => ({ ...d.data(), UIDSensor: d.id }));

      // 2. Dohvati meteo postaje
      const stationsSnap = await getDocs(collection(db, "meteoStation"));
      
      const stationsData = await Promise.all(stationsSnap.docs.map(async (docSnap) => {
        const data = docSnap.data();
        
        // Fix za GeoPoint
        const geo = data.geoLocation || { latitude: 0, longitude: 0 };
        const formattedGeo = {
          _lat: geo.latitude ?? geo._lat,
          _long: geo.longitude ?? geo._long
        };

        // Dohvati pod-kolekciju senzora za svaku postaju
        const subColRef = collection(db, "meteoStation", docSnap.id, "meteoStationSensor");
        const subSnap = await getDocs(subColRef);
        const subSensors = subSnap.docs.map(sDoc => sDoc.data());

        return {
          ...data,
          UIDMeteoStation: docSnap.id,
          geoLocation: formattedGeo,
          meteoStationSensors: subSensors
        };
      }));

      this.meteoStations = stationsData;
      this.isMounted = true;
    } catch (error) {
      console.error("Error loading data:", error);
    }
  },

  methods: {
    // --- METEO STATION LOGIC ---
    onNewMeteoStation() {
      this.meteoStation = {
        UIDMeteoStation: null,
        name: "",
        description: "",
        geoLocation: { _lat: 45.3, _long: 14.4 },
        IDMeteoStation: "",
        imageURL: null,
        meteoStationSensors: []
      };
      this.openMeteoStationDialog = true;
    },

    onUpdateMeteoStation(station) {
      this.meteoStation = JSON.parse(JSON.stringify(station));
      this.openMeteoStationDialog = true;
    },

    async onOKMeteoStationDialogClick() {
      // Validacija
      if (this.$refs.Name.hasError || this.$refs.Lat.hasError || this.$refs.Long.hasError) return;

      const colRef = collection(db, "meteoStation");
      const dataToSave = {
        ...this.meteoStation,
        geoLocation: new GeoPoint(this.meteoStation.geoLocation._lat, this.meteoStation.geoLocation._long)
      };
      delete dataToSave.meteoStationSensors; // Ne spremamo polje senzora direktno u dokument postaje

      try {
        if (this.meteoStation.UIDMeteoStation === null) {
          // ADD NEW
          const docRef = await addDoc(colRef, dataToSave);
          await setDoc(doc(db, "meteoStation", docRef.id), { UIDMeteoStation: docRef.id }, { merge: true });
          
          const newStation = { ...this.meteoStation, UIDMeteoStation: docRef.id };
          this.meteoStations.push(newStation);
        } else {
          // UPDATE EXISTING
          const docRef = doc(db, "meteoStation", this.meteoStation.UIDMeteoStation);
          await setDoc(docRef, dataToSave, { merge: true });
          
          const index = this.meteoStations.findIndex(s => s.UIDMeteoStation === this.meteoStation.UIDMeteoStation);
          if (index !== -1) {
            // Zadrži postojeće senzore u lokalnom nizu jer oni nisu u dataToSave
            const existingSensors = this.meteoStations[index].meteoStationSensors;
            this.meteoStations.splice(index, 1, { ...this.meteoStation, meteoStationSensors: existingSensors });
          }
        }
        this.openMeteoStationDialog = false;
      } catch (e) { console.error(e); }
    },

    async onDeleteMeteoStation(station) {
      this.$q.dialog({ title: 'Delete', message: 'Delete this station and all its sensors?', cancel: true })
      .onOk(async () => {
        try {
          await deleteDoc(doc(db, "meteoStation", station.UIDMeteoStation));
          this.meteoStations = this.meteoStations.filter(s => s.UIDMeteoStation !== station.UIDMeteoStation);
        } catch (e) { console.error(e); }
      });
    },

    // --- SENSORS LOGIC (SUB-COLLECTION) ---
    onNewMeteoStationSensor(station) {
      this.currentStation = station;
      this.meteoStationSensor = {
        UIDMeteoStationSensor: null,
        sensor: null,
        description: "",
        lowerLimit: 0,
        upperLimit: 100,
        IDSensor: ""
      };
      this.openMeteoStationSensorDialog = true;
    },

    onUpdateMeteoStationSensor(station, sensor) {
      this.currentStation = station;
      this.meteoStationSensor = JSON.parse(JSON.stringify(sensor));
      this.openMeteoStationSensorDialog = true;
    },

    async onOKMeteoStationSensorDialogClick() {
      const colRef = collection(db, "meteoStation", this.currentStation.UIDMeteoStation, "meteoStationSensor");

      try {
        if (this.meteoStationSensor.UIDMeteoStationSensor === null) {
          // ADD
          const docRef = await addDoc(colRef, this.meteoStationSensor);
          await setDoc(doc(colRef, docRef.id), { UIDMeteoStationSensor: docRef.id }, { merge: true });
          
          this.meteoStationSensor.UIDMeteoStationSensor = docRef.id;
          this.currentStation.meteoStationSensors.push({ ...this.meteoStationSensor });
        } else {
          // UPDATE
          const docRef = doc(colRef, this.meteoStationSensor.UIDMeteoStationSensor);
          await setDoc(docRef, this.meteoStationSensor, { merge: true });
          
          const index = this.currentStation.meteoStationSensors.findIndex(s => s.UIDMeteoStationSensor === this.meteoStationSensor.UIDMeteoStationSensor);
          if (index !== -1) this.currentStation.meteoStationSensors.splice(index, 1, { ...this.meteoStationSensor });
        }
        this.openMeteoStationSensorDialog = false;
      } catch (e) { console.error(e); }
    },

    async onDeleteMeteoStationSensor(station, sensor) {
        this.$q.dialog({ title: 'Delete', message: 'Remove sensor from station?', cancel: true })
        .onOk(async () => {
          const docRef = doc(db, "meteoStation", station.UIDMeteoStation, "meteoStationSensor", sensor.UIDMeteoStationSensor);
          await deleteDoc(docRef);
          station.meteoStationSensors = station.meteoStationSensors.filter(s => s.UIDMeteoStationSensor !== sensor.UIDMeteoStationSensor);
        });
    },

    // --- IMAGE LOGIC ---
    triggerFileInput(station) {
      this.currentStation = station;
      this.$refs.fileInput.click();
    },

    async handleImageUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      // Ovdje bi inače išao Firebase Storage, ali prema tvom kodu koristimo simulaciju/ime filea
      const fakeURL = URL.createObjectURL(file); 
      this.currentStation.imageURL = fakeURL; 

      await setDoc(doc(db, "meteoStation", this.currentStation.UIDMeteoStation), { 
        imageURL: fakeURL 
      }, { merge: true });
    },

    async removeImage(station) {
      station.imageURL = null;
      await setDoc(doc(db, "meteoStation", station.UIDMeteoStation), { imageURL: null }, { merge: true });
    }
  }
};
</script>