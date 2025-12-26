import React from 'react';
import {Link} from "react-router-dom";

const Admin = () => {
    return (
        <div>
          <h1>Administración de Administradores</h1>
<div className="p-4">
    <p>¡Bienvenido al sistema de gestión de Santa Fe Logistics!</p>
    <p>Por favor, usa los enlaces de navegación de arriba para administrar.</p>
    <h4><Link to="/">¡Haz clic aquí para volver al sitio web!</Link></h4>
</div>
        </div>
    );
};

export default Admin;