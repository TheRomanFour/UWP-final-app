import { createRouter, createWebHashHistory } from "vue-router";
import routes from "./routes";

import setup from "src/boot/veleriOIMeteoSystemSetup.js";
const auth = setup.auth;


const isUserLoggedIn = () => {
  return new Promise((resolve) => {
    if (!auth) {
      resolve(null);
      return;
    }
    const unsubscribeOnAuthStateChanged = auth.onAuthStateChanged(
      (theUser) => {
        resolve(theUser);
        unsubscribeOnAuthStateChanged();
      },
      (err) => {
        console.error(err);
        resolve(null);
        unsubscribeOnAuthStateChanged();
      },
    );
  });
};

export default function () {
  const Router = createRouter({
    history: createWebHashHistory(),
    routes,
  });

  Router.beforeEach(async (to, from, next) => {
    if (to.matched.some((record) => record.meta.auth)) {
      const user = await isUserLoggedIn();
      if (user) {
        next();
      } else {
        next("");
      }
    } else {
      next();
    }
  });

  return Router;
}