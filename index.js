require('dotenv').config();
const express = require("express");
const mysql = require("mysql");

const app = express();
const port = process.env.PORT;

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to database');
        return;
    }
    console.log('Connect to the MySQL database');
    
})

app.use(express.json());

app.post('/reward', (req, res) => {
    const { userId, stockSymbol, quantity, stockPrice} = req.body;
    if (!userId || !stockSymbol || !quantity || !stockPrice) {
        return res.status(400).json({
            error: 'Missing the required fields: userId, stockSymbobl, quantity'
        });
    }
    let sql = "INSERT INTO reward(userId, stockSymbol, quantity, stockPrice) VALUES(? , ? , ?, ?)";
    connection.query(sql, [userId, stockSymbol, quantity, stockPrice], (error, result) => {
        if (error) {
            console.error('Error in inserting the data:', error);
            return;
        }
        console.log('data is inserted successfully:', result);
        res.status(201).json({
            message: 'Reward added successfully',
            data: {
                userId,
                stockSymbol,
                quantity,
                timestamp: new Date()
            }
        })
    })
});

app.get('/today-stocks/:userId', (req, res) => {
    const { userId } = req.params;
    const sql = 'Select stockSymbol, quantity, timestamp from reward WHERE userId = ? AND rewardDate = CURDATE()';
    connection.query(sql, [userId], (error, result) => {
        if (error) {
            console.error('Data is not fetched:', error);
            return;
        }
        res.status(201).json({
            message: "Today's stocks fetched successfully",
            data: result,
        })
    })
});

app.get('/historic-inr/:userId', (req, res) => {
    const { userId } = req.params;
    const sql = "SELECT rewardDate as date , SUM(quantity * stockPrice) as totalPrice FROM reward WHERE userID = ? AND rewardDate < CURDATE() GROUP BY rewardDate ORDER BY rewardDate DESC";
    connection.query(sql, [userId], (error, result) => {
        if (error) {
            console.error('Data is not fetched:', error);
            return;
        }
        res.status(201).json({
            message: "Historic Inr values fetch sucessfully",
            data: result,
        })
    })
});

app.get("/stats/:userId", (req, res) => {
    const { userId } = req.params;
    const sql = 'SELECT stockSymbol, SUM(CASE WHEN DATE(timestamp) = CURDATE() THEN quantity ELSE 0 END) as totalQuantity,  SUM(quantity * stockPrice) as totalPrice FROM reward WHERE userId = ? GROUP BY stockSymbol';
    connection.query(sql, [userId], (error, result) => {
        if (error) {
            console.error("Date is not fetched", error);
            return;
        }
        const todayReward = {};
        let totalValue = 0;
        result.forEach(row => {
            if (row.todayQuantity > 0) {
                todayReward[row.stockPrice] = parseFloat(row.todayQuantity);
            }
            totalValue += parseFloat(row.totalPrice);
        });
        res.status(201).json({
            message: 'Stats fetched successfully',
            todayReward: result,
            currentPortfolioValue: totalValue.toFixed(2)
        })
    })
})
app.listen(port, () => {
    console.log(`Server listen at the port ${port}`);
})