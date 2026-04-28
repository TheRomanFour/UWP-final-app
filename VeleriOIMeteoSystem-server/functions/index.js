const express = require("express");
const bodyParser = require("body-parser");
const app = express();
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
var admin = require("firebase-admin");
const serviceAccount = require("./velerioimeteosystem-e0ab5-firebase-adminsdk-fbsvc-3b31efd524.json");

var models = require("./models.js");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://velerioimeteosystem-e0ab5.firebaseapp.com",
});

const db = admin.firestore();

app.get("/sensor", (request, response) => {
  let res = [];
  if (typeof request.query.id === "undefined") {
    db.collection("sensor")
      .get()
      .then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          let document = {
            id: doc.id,
            data: doc.data(),
          };
          res.push(document);
        });
        return response.send(res);
      })
      .catch(function (error) {
        return response.send("Error getting docs: " + error);
      });
  } else {
    var docRef = db.collection("sensor").doc(request.query.id);
    docRef
      .get()
      .then((doc) => {
        if (typeof doc.data() !== "undefined") {
          console.log("doc", doc.data());
          let document = {
            id: doc.id,
            data: doc.data(),
          };
          return response.send(document);
        } else {
          return response.send(
            "Error getting document " +
              request.query.id +
              ": The document is undefined",
          );
        }
      })
      .catch(function (error) {
        return response.send(
          "Error getting document " + request.query.id + ": " + error,
        );
      });
  }
});

app.put("/updateSensor", (request, response) => {
  if (Object.keys(request.body).length) {
    if (typeof request.query.id !== "undefined") {
      db.collection("sensor")
        .doc(request.query.id)
        .update(request.body)
        .then(function () {
          return response.send("Document successfully written - " + "updated!");
        })
        .catch(function (error) {
          return response.send("Error writing document: " + error);
        });
    } else {
      return response.send(
        "A parameter id is not set. " + "A document is not updated!",
      );
    }
  } else {
    return response.send(
      "No post data for new document. " + "A document is not updated!",
    );
  }
});

app.get("/meteoStation", async (request, response) => {
  let id = request.query.id || null;
  let order = models.getOrder(request.query); // Use your helper!
  let where = models.getWhere(request.query); // Use your helper!

  models
    .get(db, "meteoStation", id, order, where) // Now passing 'where'
    .then((res) => response.send(res))
    .catch((error) => response.status(500).send(error));
});



app.delete("/sensor", (request, response) => {
  if (typeof request.query.id !== "undefined") {
    db.collection("sensor")
      .doc(request.query.id)
      .delete()
      .then(function () {
        return response.send("Document successfully deleted!");
      })
      .catch(function (error) {
        return response.send("Error removing document: " + error);
      });
  } else {
    return response.send(
      "A parameter id is not set. " + "A document is not deleted!",
    );
  }
});

app.get("/meteoStationSensor", async (request, response) => {
  if (typeof request.query.id === "undefined") {
    let res = [];
    db.collection("meteoStationSensor")
      .get()
      .then((querySnapshot) => {
        querySnapshot.forEach((doc) => {
          let document = {
            id: doc.id,
            data: doc.data(),
          };
          res.push(document);
        });
        return response.send(res);
      })
      .catch(function (error) {
        return response.send("Error getting documents: " + error);
      });
  } else {
    if (typeof request.query.subCollection === "undefined") {
      let docRef = db.collection("meteoStationSensor").doc(request.query.id);
      docRef
        .get()
        .then((doc) => {
          if (typeof doc.data() !== "undefined") {
            let document = {
              id: doc.id,
              data: doc.data(),
            };
            return response.send(document);
          } else {
            let error =
              "Error getting document " + id + ": The document is undefined";
            return response.send(error);
          }
        })
        .catch(function (error) {
          return response.send(error);
        });
    } else {
      let res = [];
      let cRef = db
        .collection("meteoStationSensor")
        .doc(request.query.id)
        .collection(request.query.subCollection);
      cRef
        .get()
        .then((querySnapshot) => {
          querySnapshot.forEach((doc) => {
            let document = {
              id: doc.id,
              data: doc.data(),
            };
            res.push(document);
          });
          return response.send(res);
        })
        .catch(function (error) {
          return response.send(
            "Error getting documents " + "of subcollection: " + error,
          );
        });
    }
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
