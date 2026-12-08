/* Configuración general del sitio. Este es el único archivo que hay que tocar
   para cambiar el WhatsApp, Instagram o el sistema de reservas. */
window.SPT = {
  nombre: "Salón Solo Para Ti",
  whatsapp: "56955324338",          // sin + ni espacios
  whatsappVisible: "+56 9 5532 4338",
  instagram: "salon.soloparati",

  /* Reservas
     proveedor: "whatsapp"  -> el formulario arma un mensaje y abre WhatsApp (actual).
     proveedor: "agendapro" o "reservo" -> el botón Reservar lleva a urlAgenda
     (tu link público de AgendaPro o Reservo). Solo cambia estas dos líneas. */
  reservas: {
    proveedor: "whatsapp",
    urlAgenda: ""
  }
};
