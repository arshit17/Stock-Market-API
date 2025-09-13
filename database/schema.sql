-- create reward table:-
create table reward(
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    userId varchar(50) NOT NULL,
    stockSymbol varchar(20) NOT NULL,
    quantity decimal(18, 6) NOT NULL,
    stockPrice decimal(18, 4) NOT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    rewardDate DATE DEFAULT (CURRENT_DATE)
);

-- Insert sample reward data:-
INSERT INTO reward (userId, stockSymbol, quantity, stockPrice) VALUES
('user123', 'RELIANCE', 2.500000, 2450.75),
('user123', 'TCS', 1.000000, 3650.25),
('user456', 'INFOSYS', 3.000000, 1580.50);