import React, {useEffect, useRef, useState} from 'react';
import {Accordion, Button, Form, InputGroup, useAccordionButton} from "react-bootstrap";

import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import {doc, getDoc, setDoc} from "firebase/firestore";
import { db, storage } from "../../config/firebase";
import Swal from "sweetalert2";

import Select from "react-select";
import {fetchBrands, fetchModels, fetchBoxes, fetchLocations} from "../../hooks/useFetchData";
import {loadingContent} from "../../components/general/general-components";

const VehicleBoxes = () => {

    const [isLoading, setIsLoading] = useState(false);

    const [boxes, setBoxes] = useState(null);
    const [isChangesCompleted, setIsChangesCompleted] = useState(false);

    const [brands, setBrands] = useState(null);
    const [models, setModels] = useState(null);

    const [modelsByBrandId, setModelsByBrandId] = useState(null);

    const [locations, setLocations] = useState(null);

    useEffect(() => {

        fetchBrands().then(response => setBrands(response));
        fetchModels().then(response => setModels(response));
        fetchBoxes().then(response => setBoxes(response));
        fetchLocations().then(response => setLocations(response));

    }, []);

    const handleBrandChange = e => {

        let selectedValue = e.target.value;

        if(selectedValue && Object.values(models).length > 0) {

            let currentModels = selectedValue && Object.values(models).find(i => i.brandId == selectedValue).models;
            setModelsByBrandId(currentModels);
        }
        else {
            setModelsByBrandId(null);
        }
    }


    useEffect(() => {

        if(boxes && isChangesCompleted){
            uploadDocToFirebase();
            setIsChangesCompleted(false);
        }

    }, [boxes, isChangesCompleted])

    const handleSaveChangesButton = async event => {

       event.preventDefault();

        setIsLoading(true);

        await Promise.all(

            Object.values(boxes).map(async (item, index) => {

                if(!('File' in window && item.image instanceof File)) // if it is not file (firebaseurl) then no changes happened so skip upload
                    return null;

                const uploadedImageUrl = await uploadImageToStorage(item.image);

                setBoxes((prevState) => ({
                    ...prevState,
                    [index]: {
                        ...prevState[index],
                        image: uploadedImageUrl
                    }
                }))
            })
        );
console.log(boxes);
        setIsChangesCompleted(true);
    }

    const uploadDocToFirebase = async () => {

        setDoc(doc(db, "vehicle", "boxes"), boxes)
            .then(() => {
                setIsLoading(false);
                Swal.fire({
                    title: "Buen trabajo!",
                    text: "Todos los cambios guardados",
                    icon: "success"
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

    const uploadImageToStorage = async file => {

        return new Promise((resolve, reject) => {

            const storageRef = ref(storage, `vehicle-images/${file.name}`);
            const uploadTask = uploadBytesResumable(storageRef, file, file.type);

            uploadTask.on('state_changed', (snapshot) => {

                console.log(`snapshot`, snapshot);
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    console.log(`Upload Image is ${progress}% Done!`);

                }, (err) => {

                    console.log(`Upload Image Error: ${err}`)
                    reject();

                }, () => {

                    console.log("Upload Image is Completed!");
                    getDownloadURL(uploadTask.snapshot.ref).then(downloadURL => {

                        console.log("download url Image ready: " + downloadURL);
                        resolve(downloadURL)
                    });
                }
            );
        });
    }

    const handleAddNewSubmit = event => {

        event.preventDefault();

        console.log(event.target.elements)

        let eventElementsArray =
            Array.from(event.target.elements)
                .filter(element => element.name)
                .map(e => ({
                    [e.name]:
                        e.name !== "image"
                            ?
                                e.name === "brandId" || e.name === "modelId" || e.name === "carCount"
                                    ? e.value ? parseInt(e.value) || 0 : ""
                                    : e.value
                            :
                                e.files[0]
                }));
        let selectedLocations = eventElementsArray.filter(i => i.availableLocations).map(i => i.availableLocations);
        let newBox = Object.assign({}, ...eventElementsArray);
        newBox.availableLocations = selectedLocations;

        console.log(newBox);

        let newBoxIndex = boxes ? Object.values(boxes).length : 0;

        setBoxes((prevState) => ({
            ...prevState,
            [newBoxIndex]: newBox,
        }));

        event.target.reset();
    }
    const handleRemoveButton = (key) => {

        setBoxes(current => {

            const copy = {...current};
            delete copy[key];

            return copy;
        });

        setBoxes(current => {

            const copy = {...current};
            Object.keys(copy).map((id, index) => {

                copy[index] = copy[id];
                if(index != id) delete copy[id];
            })

            return copy;
        });
    }
    const handleInputChange = (event, index) => {

        let e = event.target ? event.target : { name: "availableLocations", value: event.map(i => i.value) };

        setBoxes(current => {
            return {
                ...current,
                [index]: {
                    ...current[index],
                    [e.name]:
                        e.name !== "image"
                            ?
                            e.name === "brandId" || e.name === "modelId" || e.name === "carCount"
                                ? e.value ? parseInt(e.value) || 0 : ""
                                : e.value
                            :
                            e.files[0]
                }
            }
        })
    }

    const handleDisplayImage = imgUrl => {
        Swal.fire({
            imageUrl: imgUrl,
            imageWidth: "100%",
            imageAlt: "Car Image"
        });
    }

    return (
        <div>
            <h1>Administracion de cajas</h1>
                <div className="d-grid gap-2 p-3">
                    {
                        boxes && brands && models && !isLoading
                        ?
                            <>
                                <Accordion>
                                    {
                                        Object.values(boxes).map((item, index) => {

                                            console.log('itemsss', item)
                                            let currBrandName = item.brandId.length != 0 ? Object.values(brands)[item.brandId] : null;
                                            let currModelsByBrandId =  item.brandId.length != 0 ? Object.values(models).find(i => i.brandId == item.brandId).models : null;
                                            let currModelName = currModelsByBrandId ? currModelsByBrandId[item.modelId] : null;

                                            return (
                                               <Accordion.Item key={index} eventKey={index}>
    <Accordion.Header className="m-0 p-0">
        {currBrandName} / {currModelName}
    </Accordion.Header>
    <Accordion.Body>
        <div className="mb-3 input-groups-1">
            <h3>Características de la caja</h3>

            {/* Marca */}
            <InputGroup className="my-1">
                <InputGroup.Text>Marca</InputGroup.Text>
                <Form.Select
                    name="brandId"
                    defaultValue={item.brandId}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Seleccione una marca...</option>
                    {Object.entries(brands).map(([key, value]) => (
                        <option value={key} key={key}>{value}</option>
                    ))}
                </Form.Select>
            </InputGroup>

            {/* Modelo */}
            <InputGroup className="my-1">
                <InputGroup.Text>Modelo</InputGroup.Text>
                <Form.Select
                    name="modelId"
                    defaultValue={item.modelId}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Seleccione un Modelo...</option>
                    {currModelsByBrandId && Object.entries(currModelsByBrandId).map(([key, value]) => (
                        <option value={key} key={key}>{value}</option>
                    ))}
                </Form.Select>
            </InputGroup>

            {/* Imagen */}
            <InputGroup className="my-1">
                <InputGroup.Text>Imagen</InputGroup.Text>
                <Form.Control
                    type="file"
                    name="image"
                    onChange={event => handleInputChange(event, index)}
                />
                <Button variant="warning" type="button" onClick={() => handleDisplayImage(item.image)}>
                    Ver si Existe IMG
                </Button>
            </InputGroup>

            {/* Largo */}
            <InputGroup className="my-1">
                <InputGroup.Text>Largo</InputGroup.Text>
                <Form.Select
                    name="size"
                    defaultValue={item.size}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona largo...</option>
                    <option value='48 ft'>48 ft</option>
                    <option value='53 ft'>53 ft</option>
                </Form.Select>
            </InputGroup>

            {/* Ancho Interior */}
            <InputGroup className="my-1">
                <InputGroup.Text>Ancho Interior</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="width"
                    placeholder="Ej. 2.44 m"
                    defaultValue={item.width}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Alto Interior */}
            <InputGroup className="my-1">
                <InputGroup.Text>Alto Interior</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="height"
                    placeholder="Ej. 2.70 m"
                    defaultValue={item.height}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Capacidad */}
            <InputGroup className="my-1">
                <InputGroup.Text>Capacidad (KG)</InputGroup.Text>
                <Form.Control
                    type="number"
                    name="capacityKg"
                    placeholder="Ej. 25,000"
                    defaultValue={item.capacityKg}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Tipo de puerta */}
            <InputGroup className="my-1">
                <InputGroup.Text>Tipo de Puerta</InputGroup.Text>
                <Form.Select
                    name="doorType"
                    defaultValue={item.doorType}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona tipo...</option>
                    <option value="Cortina">Cortina</option>
                    <option value="Doble Hoja">Doble Hoja</option>
                </Form.Select>
            </InputGroup>

            {/* Piso */}
            <InputGroup className="my-1">
                <InputGroup.Text>Piso</InputGroup.Text>
                <Form.Select
                    name="floorType"
                    defaultValue={item.floorType}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona tipo...</option>
                    <option value="Madera">Madera</option>
                    <option value="Madera reforzada">Madera reforzada</option>
                    <option value="Antiderrapante">Antiderrapante</option>
                </Form.Select>
            </InputGroup>

            {/* Condición */}
            <InputGroup className="my-1">
                <InputGroup.Text>Condición</InputGroup.Text>
                <Form.Select
                    name="condition"
                    defaultValue={item.condition}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona condición...</option>
                    <option value="A">A (Excelente)</option>
                    <option value="B">B (Buena)</option>
                    <option value="C">C (Uso normal)</option>
                </Form.Select>
            </InputGroup>

            {/* Suspensión */}
            <InputGroup className="my-1">
                <InputGroup.Text>Suspensión</InputGroup.Text>
                <Form.Select
                    name="suspension"
                    defaultValue={item.suspension}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona suspensión...</option>
                    <option value="Aire">Aire</option>
                    <option value="Mecánica">Mecánica</option>
                </Form.Select>
            </InputGroup>

            {/* Placa */}
            <InputGroup className="my-1">
                <InputGroup.Text>Placa</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="plate"
                    placeholder="Número de placa"
                    defaultValue={item.plate}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Ubicación */}
            <InputGroup className="my-1">
                <InputGroup.Text>Ubicación</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="location"
                    placeholder="Ej. Monterrey, NL"
                    defaultValue={item.location}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Estado */}
            <InputGroup className="my-1">
                <InputGroup.Text>Estado</InputGroup.Text>
                <Form.Select
                    name="status"
                    defaultValue={item.status}
                    onChange={event => handleInputChange(event, index)}
                >
                    <option value="">Selecciona estado...</option>
                    <option value="Disponible">Disponible</option>
                    <option value="Rentada">Rentada</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                </Form.Select>
            </InputGroup>
        </div>

        <div className="mt-3 input-groups-2">
            <h3>Información de la Caja</h3>

            {/* Cantidad disponible */}
            <InputGroup className="my-1">
                <InputGroup.Text>Cantidad Disponible</InputGroup.Text>
                <Form.Control
                    type="number"
                    name="boxCount"
                    placeholder="Número de cajas disponibles..."
                    defaultValue={item.boxCount}
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>

            {/* Ubicaciones Disponibles */}
            <InputGroup className="my-1">
                <InputGroup.Text>Ubicaciones Disponibles</InputGroup.Text>
                <Select
                    isMulti
                    name="availableLocations"
                    defaultValue={item.availableLocations && item.availableLocations.map(i => ({ label: locations[i], value: i }))}
                    options={Object.entries(locations).map(([key, value]) => ({ label: value, value: key }))}
                    className="react-select w-75"
                    classNamePrefix="select"
                    onChange={event => handleInputChange(event, index)}
                />
            </InputGroup>
        </div>

        <div className="mt-3 input-groups-2">
            <Button
                variant="danger"
                type="button"
                className="w-100"
                onClick={() => handleRemoveButton(index)}
            >
                Eliminar Caja
            </Button>
        </div>
    </Accordion.Body>
</Accordion.Item>

                                            )
                                        })
                                    }
                                </Accordion>

                               <Accordion>
    <Accordion.Item>
        <Accordion.Header className="m-0 p-0">Agregar Nueva Caja</Accordion.Header>
        <Accordion.Body>
            <Form onSubmit={handleAddNewSubmit}>
                
                {/* PROPIEDADES DE LA CAJA */}
                <div className="mb-3 input-groups-1">
                    <h3>Propiedades de la Caja</h3>

                    {/* Marca */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Marca</InputGroup.Text>
                        <Form.Select
                            name="brandId"
                            onChange={handleBrandChange}
                            required
                        >
                            <option value="">Selecciona una marca...</option>
                            {brands &&
                                Object.entries(brands).map(([key, value]) => (
                                    <option value={key} key={key}>{value}</option>
                                ))
                            }
                        </Form.Select>
                    </InputGroup>

                    {/* Modelo */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Modelo</InputGroup.Text>
                        <Form.Select name="modelId" required>
                            <option value="">Selecciona un modelo...</option>
                            {modelsByBrandId &&
                                Object.entries(modelsByBrandId).map(([key, value]) => (
                                    <option value={key} key={key}>{value}</option>
                                ))
                            }
                        </Form.Select>
                    </InputGroup>

                    {/* Imagen */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Imagen</InputGroup.Text>
                        <Form.Control type="file" name="image" required />
                    </InputGroup>

                    {/* Largo */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Largo</InputGroup.Text>
                        <Form.Select name="size" required>
                            <option value="">Selecciona el largo...</option>
                            <option value="48">48"</option>
                            <option value="53">53"</option>
                        </Form.Select>
                    </InputGroup>
  {/* Ancho Interior */}
            <InputGroup className="my-1">
                <InputGroup.Text>Ancho Interior</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="width" required
                />
            </InputGroup>

            {/* Alto Interior */}
            <InputGroup className="my-1">
                <InputGroup.Text>Alto Interior</InputGroup.Text>
                <Form.Control
                    type="text"
                    name="height" required
                />
            </InputGroup>

            {/* Capacidad */}
            <InputGroup className="my-1">
                <InputGroup.Text>Capacidad (KG)</InputGroup.Text>
                <Form.Control
                    type="number"
                    name="capacityKg" required
                />
            </InputGroup>
                    {/* Tipo de Puerta */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Tipo de Puerta</InputGroup.Text>
                        <Form.Select name="doorType" required>
                            <option value="">Selecciona tipo de puerta...</option>
                           <option value="Cortina">Cortina</option> 
                           <option value="Doble Hoja">Doble Hoja</option>
                        </Form.Select>
                    </InputGroup>

                    {/* Tipo de Piso */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Tipo de Piso</InputGroup.Text>
                        <Form.Select name="floorType" required>
                            <option value="">Selecciona tipo de piso...</option>
                            <option value="Madera">Madera</option>
                            <option value="Madera reforzada">Madera Reforzada</option>
                            <option value="Antiderrapante">Antiderrapante</option>
                        </Form.Select>
                    </InputGroup>

                    {/* Condición */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Condición</InputGroup.Text>
                        <Form.Select name="condition" required>
                            <option value="">Selecciona condición...</option>
                            <option value="A">A (Excelente)</option>
                            <option value="B">B (Buena)</option>
                            <option value="C">C (Uso normal)</option>
                        </Form.Select>
                    </InputGroup>
                </div>

                {/* INFORMACIÓN ADICIONAL */}
                <div className="mt-3 input-groups-2">
                    <h3>Información Adicional</h3>

                    {/* Cantidad */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Cantidad Disponible</InputGroup.Text>
                        <Form.Control
                            type="number"
                            name="boxCount"
                            placeholder="Número de cajas disponibles..."
                            required
                        />
                    </InputGroup>

                    {/* Ubicaciones */}
                    <InputGroup className="my-1">
                        <InputGroup.Text>Ubicaciones Disponibles</InputGroup.Text>
                        <Select
                            isMulti
                            name="availableLocations"
                            options={Object.entries(locations).map(([key, value]) => ({
                                label: value,
                                value: key
                            }))}
                            className="react-select w-75"
                            classNamePrefix="select"
                            required
                        />
                    </InputGroup>
                </div>

                {/* BOTÓN AGREGAR */}
                <div className="mt-3 input-groups-3">
                    <Button variant="primary" type="submit" className="w-100">
                        Agregar Caja
                    </Button>
                </div>
            </Form>
        </Accordion.Body>
    </Accordion.Item>
</Accordion>


                                <Button variant="success" type="button" onClick={handleSaveChangesButton}>
                                    Guardar cambios
                                </Button>
                            </>
                        :
                            loadingContent
                    }
                </div>
        </div>
    );
};

export default VehicleBoxes;