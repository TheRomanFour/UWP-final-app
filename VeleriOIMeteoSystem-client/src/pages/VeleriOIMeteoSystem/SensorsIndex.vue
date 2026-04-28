<template>
  <div class="q-pa-lg row justify-center">
    <div class="col" style="max-width: 500px">
      <q-table
        v-if="isMounted"
        title="Sensors"
        :rows="sensors"
        :columns="columns"
        row-key="UIDSensor"
        flat
      >
        <template v-slot:top>
          <q-btn color="primary" label="Add sensor" @click="onNewRow" />
        </template>
        <template v-slot:body-cell="props">
          <q-td :props="props">
            <div v-if="props.col.name === 'actions'">
              <q-btn dense color="primary" icon="edit" @click="onUpdateRow(props.row)" />
              <q-btn dense color="primary" icon="delete" @click="onDeleteRow(props.row)" />
            </div>
            <div v-else>
              {{ props.row[props.col.field] }}
            </div>
          </q-td>
        </template>
      </q-table>
    </div>

    <q-dialog v-model="openDialog">
      <q-card class="q-dialog-plugin">
        <q-card-section>
          <div class="text-h6">Sensor</div>
        </q-card-section>
        <q-separator />
        <q-card-section>
          <q-input
            ref="Type"
            :error="!sensor.type || sensor.type.length === 0"
            error-message="Type is required."
            label="Type"
            v-model="sensor.type"
          />
          <q-input
            ref="UnitOfMeasure"
            :error="!sensor.unitOfMeasure || sensor.unitOfMeasure.length === 0"
            error-message="Unit of measure is required."
            label="Unit Of Measure"
            v-model="sensor.unitOfMeasure"
          />
        </q-card-section>
        <q-card-actions align="right">
          <q-btn color="primary" label="OK" @click="onOKClick" />
          <q-btn color="primary" label="Cancel" @click="onCancelClick" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script>
import { collection, getDocs, addDoc, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../boot/veleriOIMeteoSystemSetup.js';

export default {
  name: "SensorsIndex",

  data() {
    return {
      openDialog: false,
      sensor: {
        UIDSensor: null,
        type: null,
        unitOfMeasure: null,
      },
      isMounted: false,
      sensors: [],
      columns: [
        {
          name: "type",
          label: "Type",
          align: "left",
          field: "type",
          sortable: true,
        },
        {
          name: "unitOfMeasure",
          label: "Unit of Measure",
          align: "left",
          field: "unitOfMeasure",
          sortable: true,
        },
        {
          name: "actions",
          label: "Actions",
          align: "left",
          field: null,
          sortable: false,
        },
      ],
    };
  },

  async mounted() {
    const collectionRef = collection(db, "sensor");
    try {
      const snapshot = await getDocs(collectionRef);
      snapshot.forEach((document) => {
        this.sensors.push({ ...document.data(), UIDSensor: document.id });
      });
      this.isMounted = true;
    } catch (error) {
      console.error("Error fetching documents: ", error);
    }
  },

  methods: {
    onNewRow() {
      this.sensor = { UIDSensor: null, type: null, unitOfMeasure: null };
      this.openDialog = true;
    },

    async onOKClick() {
      if (!this.$refs.Type.hasError && !this.$refs.UnitOfMeasure.hasError) {
        const collectionRef = collection(db, "sensor");
        try {
          if (this.sensor.UIDSensor === null) {
            const docRef = await addDoc(collectionRef, {
              type: this.sensor.type,
              unitOfMeasure: this.sensor.unitOfMeasure,
            });
            await setDoc(doc(db, "sensor", docRef.id), { UIDSensor: docRef.id }, { merge: true });
            this.sensor.UIDSensor = docRef.id;
            this.sensors.push({ ...this.sensor });
          } else {
            const docRef = doc(db, "sensor", this.sensor.UIDSensor);
            await setDoc(docRef, {
              UIDSensor: this.sensor.UIDSensor,
              type: this.sensor.type,
              unitOfMeasure: this.sensor.unitOfMeasure,
            });
            const index = this.sensors.findIndex(s => s.UIDSensor === this.sensor.UIDSensor);
            if (index !== -1) {
              this.sensors.splice(index, 1, { ...this.sensor });
            }
          }
          this.openDialog = false;
        } catch (error) {
          console.error("Error adding/updating document: ", error);
        }
      }
    },

    onCancelClick() {
      this.openDialog = false;
    },

    onUpdateRow(sensor) {
      this.sensor = { ...sensor };
      this.openDialog = true;
    },

    async onDeleteRow(row) {
      this.$q.dialog({
        title: "Delete",
        message: "Confirm deletion.",
        ok: true,
        cancel: true,
      }).onOk(async () => {
        const docRef = doc(db, "sensor", row.UIDSensor);
        try {
          await deleteDoc(docRef);
          const index = this.sensors.findIndex(s => s.UIDSensor === row.UIDSensor);
          if (index >= 0) {
            this.sensors.splice(index, 1);
          }
        } catch (error) {
          console.error("Error removing document: ", error);
        }
      });
    },
  },
};
</script>