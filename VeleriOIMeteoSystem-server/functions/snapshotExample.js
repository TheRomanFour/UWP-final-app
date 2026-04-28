const timeout = 60000; // miliseconds -> 60 seconds
console.log("Finish after %o seconds", timeout / 1000);
var admin = require("firebase-admin");
var serviceAccount = require("./velerioimeteosystem-e0ab5-firebase-adminsdk-fbsvc-3b31efd524.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
const db = admin.firestore();
const stopTestSnapshot = () => {
  testSnapshot(); // closing the reference to the snapshot
  console.log("Program finished after %o seconds", timeout / 1000);
};
var testSnapshot = db.collection("sensor").onSnapshot((querySnapshot) => {
  console.log("___________________________");
  console.log("Snapshot reading ...");
  querySnapshot.forEach((doc) => {
    let document = {
      id: doc.id,
      data: doc.data(),
    };
    console.log(
      "Document id: %o - Document data: %o",
      document.id,
      document.data,
    );
  });
  console.log("Snapshot changes reading ...");
  querySnapshot.docChanges().forEach((change) => {
    let document = { id: change.doc.id, data: change.doc.data() };
    console.log(
      "Change type: %o - Document id: %o - Document data: %o",
      change.type,
      document.id,
      document.data,
    );
  });
});
setTimeout(stopTestSnapshot, timeout);
