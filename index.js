const express = require("express");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

// console.log(process.env.PTC_DB_USER);
// console.log(process.env.PTC_DB_PASS);

const uri = `mongodb+srv://${process.env.PTC_DB_USER}:${process.env.PTC_DB_PASS}@cluster0.uzfctdd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const plantsCollection = client.db("PlantsDB").collection("plants");
    const usersCollection = client.db("PlantsDB").collection("users");

    app.post("/plants", async (req, res) => {
      const newPlants = req.body;
      const result = await plantsCollection.insertOne(newPlants);
      res.send(result);
    });

    //get all plants
    app.get("/plants", async (req, res) => {
      const cursor = plantsCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    //get latest 6 plants by id
    app.get("/plants/latest", async (req, res) => {
      const cursor = plantsCollection.find().sort({ _id: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    //get one plants by their id
    app.get("/plants/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await plantsCollection.findOne(query);
      res.send(result);
    });

    //sorting plants collection based on useremail
    app.get("/plants/user/:email", async (req, res) => {
      const email = req.params.email;
      const query = { userEmail: email };
      const result = await plantsCollection.find(query).toArray();
      res.send(result);
    });

    //update user's plant
    app.put("/plants/:id", async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) };
      const options = { upsert: true };
      const updatedPlant = req.body;
      const updatedDoc = {
        $set: updatedPlant,
      };
      const result = await plantsCollection.updateOne(
        filter,
        updatedDoc,
        options
      );
      res.send(result);
    });

    app.delete("/plants/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await plantsCollection.deleteOne(query);
      res.send(result);
    });

    //users APIs
    //get user
    app.get("/plants-user", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    app.post("/plants-user", async (req, res) => {
      const newUser = req.body;
      console.log(newUser);
      const result = await usersCollection.insertOne(newUser);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // await client.close();
  }
}
run().catch(console.dir);

app.get("/", (req, res) => {
  res.send(
    "plant-care-tracker server is growing and making the world beautiful!"
  );
});

app.listen(port, () => {
  console.log(`plant-care-tracker server is running on port ${port}`);
});
