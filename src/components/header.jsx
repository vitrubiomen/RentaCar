import React, {useEffect} from 'react';

import useAuthentication from "../hooks/useAuthentication";

import {useNavigate, Link, NavLink, useLocation} from "react-router-dom";
import {Container, Row, Nav, Navbar, NavDropdown, Col, Button} from "react-bootstrap";

import Swal from "sweetalert2";

import {IoLocation, IoLocationOutline} from "react-icons/io5";
import {LiaCarSideSolid, LiaHandsHelpingSolid} from "react-icons/lia";
import {BsTelephoneFill} from "react-icons/bs";
import {GrMail} from "react-icons/gr";
import {useSelector} from "react-redux";
import {FaUser, FaUserPlus} from "react-icons/fa";
import {RxSlash} from "react-icons/rx";

import { isAdmin } from "../config/general";

const Header = () => {

    const location = useLocation();

    const user = useSelector(({UserSlice}) => UserSlice.user);
    const {signOutCall} = useAuthentication();

    const handleLogout = async () => {
        await signOutCall();
    }

    const handleHelpButtonClick = e => {
        e.preventDefault()

        Swal.fire(
            'Do you need help?',
            'You can contact with us 24/7.',
            'question'
        )
    }

    return <>
        {
            !location.pathname.includes("admin") &&
            <header id="header">
                {
                    isAdmin(user.role) &&
                    <NavLink to="/admin">
                        <Button variant="primary" className="w-100 rounded-0 fw-bold">
                           Click para entrar al panel de administracion
                        </Button>
                    </NavLink>
                }
                <Navbar bg="dark" data-bs-theme="dark" collapseOnSelect expand="lg" className="bg-body-tertiary header-line-1">
                    <Container>
                        <Navbar.Brand as={Link} to="/">Santa Fe Logistics</Navbar.Brand>
                        <Navbar.Toggle aria-controls="responsive-navbar-nav" />
                        <Navbar.Collapse id="responsive-navbar-nav">
                            <Nav className="me-auto">
                                <Nav.Link as={Link} to="/" eventKey="i">Inicio</Nav.Link>
                                <Nav.Link as={Link} to="/about" eventKey="i">Acerca de</Nav.Link>
                                {/* <Nav.Link as={Link} to="/services" eventKey="i">Servicios</Nav.Link> */}
                                <Nav.Link as={Link} to="/vehicles" eventKey="i">Cajas</Nav.Link>
                               {/*  <Nav.Link as={Link} to="/client" eventKey="i">Client</Nav.Link> */}
                                <Nav.Link as={Link} to="/contact" eventKey="i">Contacto</Nav.Link>
                            </Nav>
                            <Nav>
                                {
                                    user.email
                                        ?
                                        <Nav.Link as={Link} to="/my-rentals" eventKey="i">Mis Rentas <LiaCarSideSolid size="1.25em" className="align-text-top"/></Nav.Link>
                                        :
                                        <>
                                            <Nav.Link as={Link} to="/login" className="d-inline px-0-md" eventKey="i">Inicio <FaUser className="align-text-top"/></Nav.Link>
                                            <RxSlash className="mt-2 d-none d-lg-block"/>
                                            <Nav.Link as={Link} to="/sign-up" className="d-inline px-0-md" eventKey="i">Registro <FaUserPlus size="1.1em" className="align-text-top"/></Nav.Link>
                                        </>
                                }
                                {/* <Nav.Link as={Link} to="/" onClick={handleHelpButtonClick}>Ayuda <LiaHandsHelpingSolid size="1.25em" className="align-text-bottom"/></Nav.Link> */}
                                {
                                    user.email && <Button variant="danger" className="py-0" onClick={handleLogout} eventKey="i">Salir</Button>
                                }
                            </Nav>
                        </Navbar.Collapse>
                    </Container>
                </Navbar>
                <Container fluid className="header-line-2 py-md-2 text-white fs-5">
                    <Row className="justify-content-md-center text-center">
                        <Col xs={12} md={8}>
                            <Row>
                                <Col xs={12} md={4}>
                            <span className="fs-6">
                                <IoLocation className="header-line-2-icon"/>&nbsp;
                                <a href="https://www.google.com/maps/place/Centro+C%C3%ADvico,+Mexicali,+Baja+California,+M%C3%A9xico/@32.6419,-115.4738,17z" target="_blank" className="text-white">Mexicali</a>
                            </span>
                                </Col>
                                <Col xs={12} md={4}>
                          <span className="fs-6">
                            <BsTelephoneFill size="0.9em" className="header-line-2-icon"/>&nbsp;
                              <a href="tel:+526861352032" target="_blank" className="text-white">(686) 135-2032</a>
                          </span>
                                </Col>
                                <Col xs={12} md={4}>
                          <span className="fs-6">
                            <GrMail className="header-line-2-icon"/>&nbsp;
                              <a href="mailto:rentassantafe@hotmail.com" target="_blank" className="text-white">rentassantafe@hotmail.com</a>
                          </span>
                                </Col>
                            </Row>
                        </Col>
                    </Row>
                </Container>
            </header>
        }
    </>
};

export default Header;