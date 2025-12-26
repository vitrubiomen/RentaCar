const demoBrands = {
    "0": "Stoughton",
    "1": "Utility",
    "2": "Great Dane",
    "3": "Wabash",
    "4": "Hyundai Translead"
}
const demoModels = {
     "0": {
        "brandId": 0,
        "models": {
            "0": "Z-Plate",
            "1": "Plated Composite"
        }
    },
    "1": {
        "brandId": 1,
        "models": {
            "0": "4000D-X",
            "1": "4000AE"
        }
    },
    "2": {
        "brandId": 2,
        "models": {
            "0": "Champion",
            "1": "Freedom XP"
        }
    },
    "3": {
        "brandId": 3,
        "models": {
            "0": "DuraPlate",
            "1": "National HD"
        }
    },
    "4": {
        "brandId": 4,
        "models": {
            "0": "Composite XT",
            "1": "Dry Van Standard"
        }
    }
}
const demoBoxes = {
    "0": {
        "brandId": 0,
        "modelId": 0,
        "size": "48 ft",
        "doorType": "Cortin",
        "floorType": "Madera",
        "condition": "A",
        "availableLocations": ["0", "2"],
        "image": "https://firebasestorage.googleapis.com/v0/b/santafelogistics-2e3c4.firebasestorage.app/o/vehicle-images%2Fabout-image.png?alt=media&token=2e64d9a2-957b-48a9-8025-27556928e267",
        "width": "2.44 m",
        "height": "2.70 m",
        "capacityKg": 25000,
        "suspension": "Aire",
        "plate": "ABC123",
        "location": "Monterrey, NL",
        "status": "Disponible",
        "boxCount": 5
    }
};


const demoLocations = {
    "0": "Mexicali, Baja California",
    "1": "Mexicali, Baja California"
}

export { demoBrands, demoModels, demoBoxes, demoLocations }