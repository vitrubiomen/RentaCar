import React, {useEffect, useState} from 'react';
import {Accordion, Button, Card, Col, Form, InputGroup, ListGroup, Row} from "react-bootstrap";

import {fetchBoxes, fetchLocations, fetchReservations} from "../../hooks/useFetchData";
import {loadingContent} from "../../components/general/general-components";
import {BsCarFront, BsFillCarFrontFill, BsFillFuelPumpFill} from "react-icons/bs";
import {TbTruck, TbBox, TbDoor} from "react-icons/tb";
import {PiEngineFill} from "react-icons/pi";

import {doc, getDocs, deleteDoc, query, collection, where} from "firebase/firestore";
import { db } from "../../config/firebase";
import Swal from "sweetalert2";

const RentalsManager = () => {

    const [isLoading, setIsLoading] = useState(true);

    const [boxes, setBoxes] = useState(null);
    const [locations, setLocations] = useState(null);

    const [reservations, setReservations] = useState(null);

    const groupReservationsWithSameOwner = (allReservations) => {

        return allReservations.reduce((acc, curr) => {

            let key = curr["reservationOwner"]
            if(!acc[key]) acc[key] = []

            acc[key].push(curr)

            return acc
        }, {});
    }

    useEffect(() => {

        Promise.all([
            fetchBoxes(),
            fetchLocations(),
            fetchReservations(),
        ])
        .then(responses => {
            setBoxes(responses[0])
            setLocations(responses[1])
            setReservations( responses[2] ? groupReservationsWithSameOwner(responses[2]) : responses[2] )

            setIsLoading(false);
        });
    }, []);

    const handleCancelAllReservations = () => {

    }
    const handleCancelUserReservations = async (owner) => {

        Swal.fire({
            title: "Deseas cancelar la renta de este usuario?",
            text: "¡No podrás revertir esto!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Si, cancelar todo!",
            cancelButtonText: "No"
        }).then(async (result) => {

            if (result.isConfirmed) {

                const q = query(collection(db, "rentals"), where("reservationOwner", "==", owner));
                const querySnapshot = await getDocs(q);

                Promise.all(querySnapshot.docs.map(async (doc) => {
                    await deleteDoc(doc.ref)
                }))
                    .then(() => {

                        Swal.fire(
                            `Todas las rentas del usuario han sido canceladas!`,
                            `¡La renta ha sido eliminada!`,
                            'Exito'
                        ).then((result) => {
                            if (result.isConfirmed) {
                                window.location.reload();
                            }
                        });
                    })
                    .catch(err => {
                        console.log(err);
                        Swal.fire({
                            icon: "error",
                            title: "Oops...",
                            text: "Something went wrong!"
                        });
                    });;
            }
        });
    }

    const handleCancelSpecificReservation = async documentId => {

        Swal.fire({
             title: "¿Quieres cancelar esta renta?",
    text: "¡No podrás revertir esta acción!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, cancelarlo!",
            cancelButtonText: "No"
        }).then((result) => {
            if (result.isConfirmed) {

                deleteDoc(doc(db, "rentals", documentId))
                    .then(() => {

                        Swal.fire(
                            'Renta canelada!',
                            '¡La caja seleccionada ha sido retirado!',
                            'success'
                        ).then((result) => {
                            if (result.isConfirmed) {
                                window.location.reload();
                            }
                        });
                    })
                    .catch(err => {
                        console.log(err);
                        Swal.fire({
                            icon: "error",
                            title: "Oops...",
                            text: "Something went wrong!"
                        });
                    });
            }
        });
    }

    return (
        <div>
            <h1>Administrar rentas</h1>
            <div className="d-grid gap-2 p-3">
                {
                    !isLoading
                    ?
                        reservations
                        ?
                            <Accordion>
                                {
                                    Object.entries(reservations).map(([groupKey, reserveGroup], index) =>

                                        <Accordion.Item key={index} eventKey={index}>
                                            <Accordion.Header className="m-0 p-0">
                                                <h3 className="m-0 p-0">
                                                    <span>Usuario: </span>
                                                    <span className="fw-600">{groupKey}</span>
                                                </h3>
                                            </Accordion.Header>
                                            <Accordion.Body>
                                                <Accordion className="my-2">
                                                {
                                                    reserveGroup.map((reserveData, index) =>
                                                        <Accordion.Item eventKey={index}>
                                                            <Accordion.Header className="m-0 p-0">
                                                                <h3 className="m-0 p-0">
                                                                    <BsFillCarFrontFill size="2em" className="me-2" style={{marginTop: "-10px"}}/>
                                                                    <span className="fs-5 fw-bold">{`${reserveData.carBrand} / ${reserveData.carModel}`}</span>
                                                                </h3>
                                                            </Accordion.Header>
                                                            <Accordion.Body>
                                                                    <Col xs={12}>
                                                                        <Row>
                                                                            <Col xs={12} md={6}>
                                                                                <img src={boxes[reserveData.carId].image} alt={`${reserveData.carBrand} / ${reserveData.carModel}`} />
                                                                            </Col>
                                                                            <Col xs={12} md={6}>
                                                                                 {/*  <ListGroup variant="flush">
                                                                                  

                                                                                   <ListGroup.Item variant="secondary" action>
                                                                                                                                <TbTruck size="2em" className="me-2" style={{marginTop: "-10px"}}/>
                                                                                                                                <span className="fs-5 fw-bold">{`${carBrand} / ${carModel}`} {boxes[boxId].size}</span>
                                                                                                                            </ListGroup.Item>
                                                                                                                             <ListGroup.Item action>
                                                                                                                               <TbBox  size="2em" className="me-2" style={{marginTop: "-8px"}}/>
                                                                                                                                <span className="fs-6">Altura:</span> &nbsp;
                                                                                                                                <span className="fs-5 fw-bold">{boxes[boxId].width}</span>
                                                                                                                            </ListGroup.Item>
                                                                                                                            <ListGroup.Item action>
                                                                                                                               <TbBox  size="2em" className="me-2" style={{marginTop: "-8px"}}/>
                                                                                                                                <span className="fs-6">Ancho:</span> &nbsp;
                                                                                                                                <span className="fs-5 fw-bold">{boxes[boxId].height}</span>
                                                                                                                            </ListGroup.Item> 
                                                                                                                             <ListGroup.Item action>
                                                                                                                                <span className="fs-6">Tipo de puerta:</span> &nbsp;
                                                                                                                                <span className="fs-5 fw-bold">{boxes[boxId].doorType}</span>
                                                                                                                            </ListGroup.Item>
                                                                                                                           
                                                                                                                            <ListGroup.Item action>
                                                                                                                                <span className="fs-6">Tipo de piso:</span> &nbsp;
                                                                                                                                <span className="fs-5 fw-bold">{boxes[boxId].floorType}</span>
                                                                                                                            </ListGroup.Item>
                                                                                </ListGroup> */}
                                                                            </Col>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col>
                                                                                <Row>
                                                                                    <Col xs={12} md={6}>
                                                                                        <InputGroup size="lg" className="my-2">
                                                                                            <InputGroup.Text id="pick-up-locations">Pick-up Location</InputGroup.Text>
                                                                                            <Form.Select size="lg" disabled>
                                                                                                <option value={reserveData.pickupLocation}>{locations[reserveData.pickupLocation]}</option>
                                                                                            </Form.Select>
                                                                                        </InputGroup>
                                                                                    </Col>
                                                                                    <Col xs={12} md={6}>
                                                                                        <InputGroup size="lg" className="my-2">
                                                                                            <InputGroup.Text id="start-date">Start Date</InputGroup.Text>
                                                                                            <Form.Control
                                                                                                type="date"
                                                                                                min={reserveData.startDate}
                                                                                                value={reserveData.startDate}
                                                                                                disabled
                                                                                            />
                                                                                        </InputGroup>
                                                                                    </Col>
                                                                                </Row>
                                                                                <Row>
                                                                                    <Col xs={12} md={6}>
                                                                                        <InputGroup size="lg" className="my-2">
                                                                                            <InputGroup.Text id="drop-off-locations">Drop-off Location</InputGroup.Text>
                                                                                            <Form.Select size="lg" disabled>
                                                                                                <option value={reserveData.dropoffLocation} >{locations[reserveData.dropoffLocation]}</option>
                                                                                            </Form.Select>
                                                                                        </InputGroup>
                                                                                    </Col>
                                                                                    <Col xs={12} md={6}>
                                                                                        <InputGroup size="lg" className="my-2">
                                                                                            <InputGroup.Text id="end-date">End Date</InputGroup.Text>
                                                                                            <Form.Control
                                                                                                type="date"
                                                                                                min={reserveData.endDate}
                                                                                                value={reserveData.endDate}
                                                                                                disabled
                                                                                            />
                                                                                        </InputGroup>
                                                                                    </Col>
                                                                                </Row>
                                                                            </Col>
                                                                        </Row>
                                                                        <Row>
                                                                            <Col>
                                                                                <Button variant="danger" className="w-100" type="button"
                                                                                    onClick={() => handleCancelSpecificReservation(reserveData.documentId)}
                                                                                >
                                                                                    Cancel this Reservation
                                                                                </Button>
                                                                            </Col>
                                                                        </Row>
                                                                    </Col>
                                                            </Accordion.Body>
                                                        </Accordion.Item>
                                                    )
                                                }
                                                </Accordion>

                                                <div className="mt-2">
                                                    <Button variant="danger" className="w-100" type="button"
                                                        onClick={() => handleCancelUserReservations(groupKey)}
                                                    >
                                                        Cancel all reservations for this user
                                                    </Button>
                                                </div>
                                            </Accordion.Body>
                                        </Accordion.Item>
                                    )
                                }
                            </Accordion>
                            :
                            <p>No reservations have been made by users...</p>
                    :
                        loadingContent
                }
            </div>
        </div>
    );
};

export default RentalsManager;