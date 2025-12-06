-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 04, 2025 at 12:32 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `sanrio_shop`
--

-- --------------------------------------------------------

--
-- Table structure for table `order`
--

CREATE TABLE `order` (
  `orderID` int(20) NOT NULL,
  `orderDate` date NOT NULL,
  `userID` int(20) NOT NULL,
  `discount` decimal(10,2) DEFAULT 0.00,
  `total` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order`
--

INSERT INTO `order` (`orderID`, `orderDate`, `userID`, `discount`, `total`) VALUES
(999, '2025-11-30', 1, 50.00, 1450.00),
(1000, '2025-11-30', 1, 50.00, 1450.00),
(1001, '2025-12-01', 1, 0.00, 500.00),
(1002, '2025-12-04', 3, 25.00, 480.00),
(1003, '2025-12-04', 3, 0.00, 305.00),
(1004, '2025-12-04', 3, 100.00, 5.00),
(1005, '2025-12-04', 3, 100.00, 404.00);

-- --------------------------------------------------------

--
-- Table structure for table `orderdetail`
--

CREATE TABLE `orderdetail` (
  `orderDetailID` int(20) NOT NULL,
  `orderID` int(20) NOT NULL,
  `productID` int(20) NOT NULL,
  `quantity` int(100) NOT NULL,
  `price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orderdetail`
--

INSERT INTO `orderdetail` (`orderDetailID`, `orderID`, `productID`, `quantity`, `price`) VALUES
(14, 1001, 4, 2, 250.00),
(15, 1003, 5, 1, 300.00),
(16, 1004, 1, 1, 100.00),
(17, 1005, 1, 1, 100.00),
(18, 1005, 8, 1, 399.00);

-- --------------------------------------------------------

--
-- Table structure for table `payment`
--

CREATE TABLE `payment` (
  `paymentID` int(20) NOT NULL,
  `userID` int(11) NOT NULL,
  `paymentMethod` varchar(100) NOT NULL,
  `paymentNumber` varchar(50) DEFAULT NULL,
  `paymentHolder` varchar(100) DEFAULT NULL,
  `paymentExpire` varchar(10) DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `paymentDate` date NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `payment`
--

INSERT INTO `payment` (`paymentID`, `userID`, `paymentMethod`, `paymentNumber`, `paymentHolder`, `paymentExpire`, `amount`, `paymentDate`) VALUES
(5, 3, 'Credit Card', '1212312121', 'Portgus D. Ace', '2050', 0.00, '0000-00-00');

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `productID` int(11) NOT NULL,
  `userID` int(20) NOT NULL,
  `userName` varchar(100) NOT NULL,
  `productName` varchar(255) NOT NULL,
  `productPrice` decimal(10,2) NOT NULL,
  `productUnit` int(11) NOT NULL,
  `productImg` varchar(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`productID`, `userID`, `userName`, `productName`, `productPrice`, `productUnit`, `productImg`) VALUES
(1, 1, '', 'Key Chain', 100.00, 9, 'productImage-1764430767369.jpg'),
(2, 1, '', 'Kitty baby doll', 300.00, 2, 'productImage-1764502374575.jpg'),
(4, 1, '', 'Kitty baby doll', 250.00, 10, 'productImage-1764502374575.jpg'),
(5, 1, '', 'Kitty baby doll', 300.00, 2, 'productImage-1764503263488.jpg'),
(7, 2, '', 'Macaron doll', 400.00, 40, 'productImage-1764523211591.jpg'),
(8, 3, '', 'MyMelody Key-chain', 399.00, 99, 'productImage-1764790515550.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `userID` int(20) NOT NULL,
  `userName` varchar(100) NOT NULL,
  `userEmail` varchar(100) NOT NULL,
  `userPass` varchar(100) NOT NULL,
  `userTel` varchar(20) DEFAULT NULL,
  `userPayment` int(20) DEFAULT NULL,
  `userAddress` varchar(100) DEFAULT NULL,
  `profilePic` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`userID`, `userName`, `userEmail`, `userPass`, `userTel`, `userPayment`, `userAddress`, `profilePic`) VALUES
(1, 'Lev', 'Lev@gmail.com', '12345', '', NULL, '', '/img/user-1-1764784691466.jpg'),
(2, 'P', 'P@gmail.com', '12345', '', NULL, '', NULL),
(3, 'Langa', 'ppploytjnana20@gmail.com', 'pp', '0888888888', NULL, 'rayong', '/img/user-3-1764787062960.jpg');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `order`
--
ALTER TABLE `order`
  ADD PRIMARY KEY (`orderID`),
  ADD KEY `order_ibfk_1` (`userID`);

--
-- Indexes for table `orderdetail`
--
ALTER TABLE `orderdetail`
  ADD PRIMARY KEY (`orderDetailID`),
  ADD KEY `orderID` (`orderID`),
  ADD KEY `orderdetail_ibfk_2` (`productID`);

--
-- Indexes for table `payment`
--
ALTER TABLE `payment`
  ADD PRIMARY KEY (`paymentID`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`productID`),
  ADD KEY `products_ibfk_1` (`userID`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`userID`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `order`
--
ALTER TABLE `order`
  MODIFY `orderID` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1006;

--
-- AUTO_INCREMENT for table `orderdetail`
--
ALTER TABLE `orderdetail`
  MODIFY `orderDetailID` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `payment`
--
ALTER TABLE `payment`
  MODIFY `paymentID` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `productID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `userID` int(20) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `order`
--
ALTER TABLE `order`
  ADD CONSTRAINT `order_ibfk_1` FOREIGN KEY (`userID`) REFERENCES `user` (`userID`) ON DELETE CASCADE;

--
-- Constraints for table `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`userID`) REFERENCES `user` (`userID`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
