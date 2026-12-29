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
  },

  /* Pagos de la tienda
     modo: "link"    -> cada producto usa su linkPago de Mercado Pago (data/productos.json);
                        si no tiene link, usa linkGeneral (actual).
     modo: "carrito" -> botón "Agregar al carrito" para pagar varios productos juntos con
                        Checkout de Mercado Pago o Flow (requiere conectar un servidor, ver README). */
  pagos: {
    modo: "link",
    /* Link de pago general de Mercado Pago (opcional). Se usa en los productos
       que todavía no tienen su propio linkPago. Vacío = el botón avisa "disponible pronto". */
    linkGeneral: ""
  }
};
