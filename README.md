
<h1 align="center">
  <br>
  <a href="https://crop-cart-rose.vercel.app"><img src="client/src/assets/logo.png" alt="CropCart Logo" width="200" height="200" />

  <br>
  CropCart
  <br>
</h1>

<h4 align="center">A full-stack platform empowering farmers to sell fresh produce directly to consumers, built with the MERN stack and Firebase Authentication.</h4>

## About CropCart
<p>CropCart is a community-centric e-commerce platform designed to connect local farmers directly with consumers. The goal is to make fresh, high-quality crops accessible while supporting local agriculture and reducing middlemen.</p>


## Key Features

* Shop  
  - Search in English or Hindi, filter by type, season, price drops and pincode, and see farms near you or on a map.
* Shop by dish  
  - Pick a dish, or type any dish, and add everything for it that is on sale today.
* Crop and farmer pages  
  - Past prices, harvest months, ratings from people who bought the crop, and a public page for every farmer.
* Cart and checkout  
  - The cart works before signing in and is kept after. Prices and stock are checked again when the order is placed.
* Orders  
  - Follow an order from placed to delivered, cancel it before it is packed, download the invoice, rate it or order it again.
* Farmer desk  
  - A picking list for today, orders to pack and send out, quick price and stock changes, earnings and a PDF report.
* Google or email sign-in  
  - Firebase for Google accounts, JWT for the API.
* Light and dark, phone and desktop

## Run it on your computer

The API lives in its own repository, `Crop-Cart-Backend`. Its demo mode keeps everything in memory, with sample farmers, crops and orders, and needs no keys.

```bash
# in Crop-Cart-Backend
npm install
npm run demo

# in Crop-Cart/client
npm install
npm run dev
```

Settings go in `client/.env.local`:

| Name | What for |
|---|---|
| `VITE_API_URL` | Address of the API. `http://localhost:5000` for the demo server; the live API when left out |
| `VITE_FIREBASE_*` | Google sign-in |
| `VITE_GOOGLE_MAPS_API_KEY` | Map, area names and road times |
| `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Photos farmers upload |

## Tech Stack

<h3 align="left">Languages and Tools:</h3>
<p align="left"> <a href="https://expressjs.com" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB" alt="express" height="40"/> </a> 
<a href="https://firebase.google.com/" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/firebase-a08021?style=for-the-badge&logo=firebase&logoColor=ffcd34)" alt="firebase"  height="40"/> </a> 
<a href="https://www.mongodb.com/" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/MongoDB-%234ea94b.svg?style=for-the-badge&logo=mongodb&logoColor=white" alt="mongodb" height="40"/> </a> 
<a href="https://nodejs.org" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white" alt="nodejs"  height="40"/> </a> 
<a href="https://reactjs.org/" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB" alt="react"  height="40"/> </a> 
<img src="https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white" alt="react-router" height="40"/>
<a href="https://tailwindcss.com/" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="tailwind" height="40"/> </a> 
<a href="https://www.typescriptlang.org/" target="_blank" rel="noreferrer"> <img src="https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white" alt="typescript" height="40"/> </a>
<img src="https://img.shields.io/badge/express.js-%23404d59.svg?style=for-the-badge&logo=express&logoColor=%2361DAFB" alt="expressjs" height="40"/>
<img src="https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens" alt="expressjs" height="40"/> </p>

- **Frontend:** React, TypeScript, Tailwind CSS, React Router, react-hot-toast  
- **Backend:** Node.js, Express, MongoDB, Mongoose, Firebase Admin  
- **Authentication:** Firebase Authentication + JWT  
- **Storage:** MongoDB for crops and user data; localStorage for cart persistence.
