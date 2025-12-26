import React from 'react';
import { Navbar, Container, Row, Col, Button, NavDropdown } from "react-bootstrap";
import { useSelector } from "react-redux";
import useAuthentication from "../hooks/useAuthentication";
import Nav from "react-bootstrap/Nav";
import { Link } from "react-router-dom";
import Swal from 'sweetalert2';

import { doc, setDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { demoBrands, demoBoxes, demoLocations, demoModels } from '../utils/demo-content';

const AdminHeader = () => {

    const user = useSelector(({ UserSlice }) => UserSlice.user);

    const { signOutCall } = useAuthentication();
    const handleLogout = async () => {
        await signOutCall();
    }

    const handleReloadDemoContent = () => {

        Swal.fire({
            title: "¿Quieres volver al contenido predeterminado?",
            html: `¡Todo el contenido será restablecido! <br/> (marcas, modelos, cajas, ubicaciones)`,
            showCancelButton: true,
            confirmButtonText: "Reset"
        }).then(async (result) => {
            if (result.isConfirmed) {

                try {

                    await setDoc(doc(db, "vehicle", "brands"), demoBrands);
                    await setDoc(doc(db, "vehicle", "models"), demoModels);
                    await setDoc(doc(db, "vehicle", "boxes"), demoBoxes);
                    await setDoc(doc(db, "vehicle", "locations"), demoLocations);
    
                    Swal.fire("Recargado!", "", "correctamente")
                        .then((result) => {
                        if (result.isConfirmed) {
                            window.location.reload();
                        }
                    })
                }
                catch(err) {
                    console.log(err)
                    Swal.fire("Error!", "", "error")
                }
            }
        });

    }

    return (
        <header className="admin-header">
            <div className="bg-body-tertiary px-2 pt-4 pb-2">
                <Container>
                    <Row>
                        <Col xs={12} md={6} className="text-center text-sm-start">
                            <h2 className="mt-1 mb-2">
                                <Link as={Link} to="/admin">Santa Fe Logistis| Administracion</Link>
                                <Button variant="info" className="ms-1 my-2 py-1 text-white" type="button" onClick={handleReloadDemoContent}>Reload Demo Content!</Button>
                            </h2>
                        </Col>
                        <Col xs={12} md={6}>
                            <Row>
                                <Col xs={8} md={9}>
                                    <h6>
                                        Ingresaste como: <br /><label className="text-dark fw-500">{`${user.email} (${user.role})`}</label>
                                    </h6>
                                </Col>
                                <Col xs={4} md={3}>
                                    <Button variant="outline-danger" className="mt-2 py-1" type="button" onClick={handleLogout}>Salir!</Button>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Container>
            </div>
            <Navbar expand="lg" bg="white" collapseOnSelect data-bs-theme="white" className="rounded-bottom py-2">
                <Container>
                    <Navbar.Brand href="#" className="d-block d-lg-none fs-6 ms-3">Admin Menu</Navbar.Brand>
                    <Navbar.Toggle aria-controls="responsive-admin-navbar-nav" />
                    <Navbar.Collapse id="responsive-admin-navbar-nav">
                        <Nav className="ms-2">
                            <Nav.Link as={Link} to="users" eventKey="i">Usuarios</Nav.Link>
                            <NavDropdown title="Cajas">
                                <NavDropdown.Item as={Link} to="vehicles/brands" eventKey="i">Marcas</NavDropdown.Item>
                                <NavDropdown.Item as={Link} to="vehicles/models" eventKey="i">Modelos</NavDropdown.Item>
                                <NavDropdown.Divider />
                                <NavDropdown.Item as={Link} to="vehicles/boxes" eventKey="i">Lista de cajas</NavDropdown.Item>
                            </NavDropdown>
                            <Nav.Link as={Link} to="locations" eventKey="i">Locaciones</Nav.Link>
                        </Nav>
                        <Nav className="ms-lg-3 mt-2 mt-lg-0">
                            <Nav.Link as={Link} to="rentals" eventKey="i">Rentas</Nav.Link>
                            <Nav.Link as={Link} to="contact-form" eventKey="i">Formulario de contacto</Nav.Link>
                        </Nav>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </header>
    );
};

export default AdminHeader;