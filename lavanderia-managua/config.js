/* =====================================================================
   CONFIGURACIÓN DEL NEGOCIO — cambie aquí el nombre, WhatsApp, ciudad,
   zonas y precios. Todo lo demás de la app se actualiza solo.
   ===================================================================== */
window.LAV_CONFIG = {
  businessName: "Lavandería La Prueba",
  shortName: "La Prueba",
  city: "Managua",
  tagline: "Servicio completo y tintorería · Recolección y entrega por zonas",
  whatsapp: "+505 8000 0000",      // WhatsApp del negocio (número de muestra)
  phone: "+505 8000 0000",
  address: "Managua, Nicaragua",   // dirección del local (de muestra)
  currency: "C$",
  countryCode: "505",
  ticketPrefix: "LP",

  // Zonas de Managua en el orden sugerido de la ruta
  zones: [
    "Altamira", "Los Robles", "Bello Horizonte", "Villa Sandino",
    "Vistas de Momotombo", "Las Colinas", "Ciudad Sandino"
  ],

  // Precios de muestra, editables desde la pestaña Precios
  prices: [
    { id: "ciclo",     name: "Ciclo de lavado",        unit: "ciclo",   price: 200, group: "Lavado y planchado" },
    { id: "docena",    name: "Lavado por docena",      unit: "docena",  price: 160, group: "Lavado y planchado" },
    { id: "planchado", name: "Planchado por docena",   unit: "docena",  price: 180, group: "Lavado y planchado" },
    { id: "seco-camisa",   name: "Camisa (en seco)",       unit: "prenda", price: 90,  group: "Tintorería / en seco" },
    { id: "seco-pantalon", name: "Pantalón (en seco)",     unit: "prenda", price: 100, group: "Tintorería / en seco" },
    { id: "seco-saco",     name: "Saco o blazer (en seco)",unit: "prenda", price: 160, group: "Tintorería / en seco" },
    { id: "seco-vestido",  name: "Vestido (en seco)",      unit: "prenda", price: 220, group: "Tintorería / en seco" },
    { id: "seco-edredon",  name: "Edredón (en seco)",      unit: "prenda", price: 350, group: "Tintorería / en seco" }
  ]
};
