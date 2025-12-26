import React, {useState} from 'react';

import useAuthentication from "../../hooks/useAuthentication";

import { NavLink, useNavigate } from "react-router-dom"

import {Container, Row, Col, Form, Button, Alert, Spinner} from "react-bootstrap";
import {loadingContent} from "../../components/general/general-components";

const Login = () => {

    const navigate = useNavigate();

    const {isLoading, message, signInCall} = useAuthentication();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        await signInCall({email, password})
    }

    return (
        <div id="login">
            <Container className="pt-4 pb-5">
                <Row>
                    <Col>
                        <h1 className="fs-1 text-center text-uppercase">Inicio de sesión</h1>
                        {
                            message !== null &&
                            (message.isError
                            ? <Alert key="danger" variant="danger">{message.content}</Alert>
                            : <Alert key="success" variant="success">{message.content}</Alert>)
                        }
                    </Col>
                </Row>
                <Row>
                    <Col className="text-center">
                      {/*   <p className="m-0">Demo Login  (Click para llenar)</p>
                        <p className="m-0">
                            <a href="#" onClick={() => {
                                setEmail("admin@gmail.com")
                                setPassword("Admin123!")
                                }
                            }>
                                Admin: admin@gmail.com Admin123!
                            </a>
                        </p> */}
                      {/*   <p className="m-0">
                            <a href="#" onClick={() => {
                                setEmail("user@batuhanozturk.com")
                                setPassword("123456")
                                }
                            }>
                                For User: user@batuhanozturk.com 123456
                            </a>
                        </p> */}
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <Row className="justify-content-center">
                            <Col xs={12} md={8} className={isLoading ? "text-center" : null}>
                                {
                                    isLoading
                                    ?
                                        loadingContent
                                    :
                                        <Form onSubmit={handleLogin}>
                                            <Form.Group className="mb-3" controlId="formBasicEmail">
                                                <Form.Label>Correo</Form.Label>
                                                <Form.Control
                                                    type="email"
                                                    placeholder="Enter email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required={true}
                                                />
                                            </Form.Group>
                                            <Form.Group className="mb-3" controlId="formBasicPassword">
                                                <Form.Label>Contraseña</Form.Label>
                                                <Form.Control
                                                    type="password"
                                                    placeholder="Password"
                                                    value={password}
                                                    onChange={(e)=>setPassword(e.target.value)}
                                                    required={true}
                                                />
                                            </Form.Group>
                                            <Form.Group className="mb-3" controlId="formBasicCheckbox">
                                                <Form.Check type="checkbox" label="Recordar" />
                                            </Form.Group>
                                            <Button
                                                variant="primary rent-now-button primary-bg-color border-0 rounded-1 px-4 fw-bold"
                                                type="submit"
                                            >
                                                Inicio
                                            </Button>
                                        </Form>
                                }
                                <p>
                                    ¿Aún no tienes cuenta? {' '}
                                    <NavLink to="/sign-up">
                                        Regístrate
                                    </NavLink>
                                </p>
                            </Col>
                        </Row>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Login;