const routes = [
  {
    path: "/Login",
    component: () => import("layouts/LoginPageLayout.vue"),
    children: [
      { path: "", component: () => import("pages/Login/LoginIndex.vue") },
    ],
  },
  {
    path: "/Administration",
    component: () => import("layouts/VeleriOIMeteoSystemLayout.vue"),
    meta: { auth: true },
    children: [
      {
        path: "/Sensors",
        component: () => import("pages/VeleriOIMeteoSystem/SensorsIndex.vue"),
      },
      {
        path: "/MeteoStations",
        component: () => import("pages/VeleriOIMeteoSystem/MeteoStationsIndex.vue"),
      },
    ],
  },
];

if (process.env.MODE !== "ssr") {
  routes.push({
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
  });
}

export default routes;