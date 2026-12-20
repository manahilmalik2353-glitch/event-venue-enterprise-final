-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: localhost    Database: event_venue_db
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `user_name` varchar(100) NOT NULL,
  `branch_id` int DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `details` varchar(500) DEFAULT NULL,
  `ip_address` varchar(60) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=50 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,NULL,'Admin User',1,'PAYMENT_CREATED','Recorded a customer payment for Booking #101','127.0.0.1','2026-12-06 12:46:54'),(2,NULL,'Ayesha Khan',1,'VENDOR_UPDATED','Updated Bloom Decor contact details','127.0.0.1','2026-12-06 12:46:54'),(3,NULL,'Bilal Ahmed',1,'EQUIPMENT_ALLOCATED','Allocated 40 round tables to Booking #101','127.0.0.1','2026-12-06 12:46:54'),(4,NULL,'Admin User',1,'BACKUP_CREATED','Manual database backup completed','127.0.0.1','2026-12-06 12:46:54'),(5,NULL,'Sana Malik',1,'STAFF_ASSIGNED','Assigned staff to Booking #103','127.0.0.1','2026-12-06 12:46:54'),(6,NULL,'Admin User',1,'EXPENSE_DELETED','Removed duplicate expense record','127.0.0.1','2026-12-06 12:46:54'),(7,NULL,'Unknown',1,'LOGIN_FAILED','Failed login attempt','127.0.0.1','2026-12-06 12:46:54'),(8,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-08 09:07:23'),(9,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-08 09:21:52'),(10,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-10 06:53:03'),(11,2,'Ayesha Khan',1,'LOGIN_FAILED','Wrong password (1/5)','::1','2026-12-10 07:00:22'),(12,2,'Ayesha Khan',1,'LOGIN_FAILED','Wrong password (2/5)','::1','2026-12-10 07:00:24'),(13,2,'Ayesha Khan',1,'LOGIN_SUCCESS','','::1','2026-12-10 07:00:33'),(14,5,'Bilal Ahmed',1,'LOGIN_SUCCESS','','::1','2026-12-10 07:03:49'),(15,5,'Bilal Ahmed',1,'CUSTOMER_CREATED','Customer: Maha Ahad','::1','2026-12-10 07:16:25'),(16,5,'Bilal Ahmed',1,'CUSTOMER_UPDATED','Customer id: 7','::1','2026-12-10 07:16:52'),(17,2,'Ayesha Khan',1,'LOGIN_SUCCESS','','::1','2026-12-10 07:18:04'),(18,2,'Ayesha Khan',1,'CREATE_VENDOR','Added vendor \"bloom furnitures\" (ID 7)','::1','2026-12-10 07:19:57'),(19,2,'Ayesha Khan',1,'UPDATE_VENDOR','Updated vendor \"bloom furnitures\" (ID 7)','::1','2026-12-10 07:20:23'),(20,2,'Ayesha Khan',1,'DELETE_VENDOR','Deleted vendor \"bloom furnitures\" (ID 7)','::1','2026-12-10 07:20:55'),(21,2,'Ayesha Khan',1,'CREATE_VENDOR_ASSIGNMENT','Created vendor assignment (ID 7)','::1','2026-12-10 07:22:54'),(22,2,'Ayesha Khan',1,'UPDATE_VENDOR_ASSIGNMENT','Updated vendor assignment (ID 7)','::1','2026-12-10 07:23:28'),(23,2,'Ayesha Khan',1,'DELETE_VENDOR_ASSIGNMENT','Deleted vendor assignment (ID 7)','::1','2026-12-10 07:23:46'),(24,2,'Ayesha Khan',1,'CREATE_STAFF','Added staff member \"Maya Ahad\" (ID 8)','::1','2026-12-10 07:24:49'),(25,2,'Ayesha Khan',1,'UPDATE_STAFF','Updated staff member \"Maya Ahad\" (ID 8)','::1','2026-12-10 07:25:08'),(26,2,'Ayesha Khan',1,'DELETE_STAFF','Deleted staff member \"Maya Ahad\" (ID 8)','::1','2026-12-10 07:25:28'),(27,2,'Ayesha Khan',1,'CREATE_STAFF_ASSIGNMENT','Created staff assignment (ID 6)','::1','2026-12-10 07:26:43'),(28,2,'Ayesha Khan',1,'UPDATE_STAFF_ASSIGNMENT','Updated staff assignment (ID 6)','::1','2026-12-10 07:27:11'),(29,2,'Ayesha Khan',1,'DELETE_STAFF_ASSIGNMENT','Deleted staff assignment (ID 6)','::1','2026-12-10 07:27:28'),(30,2,'Ayesha Khan',1,'CREATE_EQUIPMENT','Added equipment \"speakers\" (ID 7)','::1','2026-12-10 07:28:22'),(31,2,'Ayesha Khan',1,'UPDATE_EQUIPMENT','Updated equipment \"speakers\" (ID 7)','::1','2026-12-10 07:28:44'),(32,2,'Ayesha Khan',1,'DELETE_EQUIPMENT','Deleted equipment \"speakers\" (ID 7)','::1','2026-12-10 07:28:58'),(33,2,'Ayesha Khan',1,'DELETE_ALLOCATION','Deleted equipment allocation ID 2','::1','2026-12-10 07:32:34'),(34,2,'Ayesha Khan',1,'CREATE_PAYMENT','Recorded customer payment (ID 13)','::1','2026-12-10 07:35:48'),(35,2,'Ayesha Khan',1,'UPDATE_PAYMENT','Updated customer payment (ID 13)','::1','2026-12-10 07:36:16'),(36,2,'Ayesha Khan',1,'DELETE_PAYMENT','Deleted customer payment (ID 13)','::1','2026-12-10 07:36:33'),(37,2,'Ayesha Khan',1,'CREATE_EXPENSE','Created expense \"extra lighting and speakers\" (ID 8)','::1','2026-12-10 07:37:37'),(38,2,'Ayesha Khan',1,'UPDATE_EXPENSE','Updated expense \"extra lighting and speakers\" (ID 8)','::1','2026-12-10 07:38:11'),(39,2,'Ayesha Khan',1,'DELETE_EXPENSE','Deleted expense \"extra lighting and speakers\" (ID 8)','::1','2026-12-10 07:38:24'),(40,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-10 07:39:23'),(41,5,'Bilal Ahmed',1,'LOGIN_FAILED','Wrong password (1/5)','::1','2026-12-10 07:47:38'),(42,5,'Bilal Ahmed',1,'LOGIN_FAILED','Wrong password (2/5)','::1','2026-12-10 07:47:39'),(43,5,'Bilal Ahmed',1,'LOGIN_FAILED','Wrong password (3/5)','::1','2026-12-10 07:47:51'),(44,5,'Bilal Ahmed',1,'LOGIN_SUCCESS','','::1','2026-12-10 07:48:00'),(45,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-10 07:56:08'),(46,2,'Ayesha Khan',1,'LOGIN_SUCCESS','','::1','2026-12-10 08:10:46'),(47,2,'Ayesha Khan',1,'LOGIN_SUCCESS','','::1','2026-12-10 11:41:07'),(48,2,'Ayesha Khan',1,'CREATE_VENDOR','Added vendor \"<script>alert(\'XSS Test\')</script>\" (ID 8)','::1','2026-12-10 11:42:30'),(49,1,'Manahil Malik',NULL,'LOGIN_SUCCESS','','::1','2026-12-10 11:51:05');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `backup_records`
--

DROP TABLE IF EXISTS `backup_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `backup_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `file_name` varchar(150) NOT NULL,
  `size_bytes` bigint NOT NULL DEFAULT '0',
  `type` enum('manual','scheduled') NOT NULL DEFAULT 'manual',
  `status` enum('completed','failed') NOT NULL DEFAULT 'completed',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `backup_records_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `backup_records`
--

LOCK TABLES `backup_records` WRITE;
/*!40000 ALTER TABLE `backup_records` DISABLE KEYS */;
INSERT INTO `backup_records` VALUES (1,'backup_sample_1.sql',4300000,'manual','completed',1,'2026-12-06 07:08:49'),(2,'backup_sample_2.sql',4100000,'scheduled','completed',NULL,'2026-12-06 07:08:49'),(3,'backup_sample_3.sql',0,'scheduled','failed',NULL,'2026-12-06 07:08:49');
/*!40000 ALTER TABLE `backup_records` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking_details`
--

DROP TABLE IF EXISTS `booking_details`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `event_type` varchar(60) NOT NULL,
  `guest_count` int NOT NULL,
  `special_requests` varchar(500) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  CONSTRAINT `booking_details_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking_details`
--

LOCK TABLES `booking_details` WRITE;
/*!40000 ALTER TABLE `booking_details` DISABLE KEYS */;
INSERT INTO `booking_details` VALUES (1,1,'Wedding',420,'Stage decoration'),(2,2,'Conference',120,'Projector and mics'),(3,3,'Birthday Party',200,'Cake table'),(4,4,'Wedding',500,'Flower entrance'),(5,5,'Reception',300,'Fairy lights'),(6,6,'Engagement',350,'Live music'),(7,7,'Wedding',400,'Stage decoration'),(8,8,'Seminar',100,'Lunch arrangement'),(9,9,'Mehndi',280,'Dholki setup'),(10,10,'Corporate Meeting',90,NULL),(11,11,'Wedding',550,'Red carpet');
/*!40000 ALTER TABLE `booking_details` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `venue_id` int NOT NULL,
  `customer_id` int NOT NULL,
  `event_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `status` enum('pending','confirmed','cancelled') NOT NULL DEFAULT 'pending',
  `total_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `customer_id` (`customer_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_booking_slot` (`venue_id`,`event_date`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`venue_id`) REFERENCES `venues` (`id`),
  CONSTRAINT `bookings_ibfk_3` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  CONSTRAINT `bookings_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (1,1,1,1,'2026-07-09','18:00:00','23:00:00','confirmed',250000.00,2,'2026-12-06 07:08:42'),(2,1,2,2,'2026-08-08','10:00:00','16:00:00','confirmed',80000.00,2,'2026-12-06 07:08:42'),(3,2,3,3,'2026-09-07','19:00:00','23:00:00','confirmed',150000.00,3,'2026-12-06 07:08:42'),(4,3,5,5,'2026-10-07','18:00:00','23:00:00','confirmed',300000.00,4,'2026-12-06 07:08:42'),(5,2,4,4,'2026-11-06','16:00:00','22:00:00','confirmed',180000.00,3,'2026-12-06 07:08:42'),(6,1,1,2,'2026-11-26','18:00:00','23:00:00','confirmed',250000.00,2,'2026-12-06 07:08:42'),(7,1,1,1,'2026-12-11','18:00:00','23:00:00','confirmed',250000.00,2,'2026-12-06 07:08:42'),(8,1,2,2,'2026-12-14','10:00:00','15:00:00','pending',80000.00,2,'2026-12-06 07:08:42'),(9,2,4,3,'2026-12-16','17:00:00','22:00:00','confirmed',180000.00,3,'2026-12-06 07:08:42'),(10,3,6,6,'2026-12-18','09:00:00','14:00:00','cancelled',100000.00,4,'2026-12-06 07:08:42'),(11,3,5,5,'2026-12-21','18:00:00','23:00:00','confirmed',300000.00,4,'2026-12-06 07:08:42');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `branches`
--

DROP TABLE IF EXISTS `branches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `branches` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `city` varchar(60) NOT NULL,
  `address` varchar(255) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `branches`
--

LOCK TABLES `branches` WRITE;
/*!40000 ALTER TABLE `branches` DISABLE KEYS */;
INSERT INTO `branches` VALUES (1,'Islamabad Branch','Islamabad','F-7 Markaz, Islamabad','051-1111111','isb@grandvenues.com','active','2026-12-06 07:08:42'),(2,'Lahore Branch','Lahore','Gulberg III, Lahore','042-2222222','lhr@grandvenues.com','active','2026-12-06 07:08:42'),(3,'Karachi Branch','Karachi','Clifton Block 5, Karachi','021-3333333','khi@grandvenues.com','active','2026-12-06 07:08:42');
/*!40000 ALTER TABLE `branches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `budgets`
--

DROP TABLE IF EXISTS `budgets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `budgets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `category` varchar(50) NOT NULL,
  `estimated_amount` decimal(12,2) NOT NULL,
  `notes` varchar(500) DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_budget_booking` (`booking_id`),
  CONSTRAINT `budgets_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `budgets_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `budgets_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `budgets`
--

LOCK TABLES `budgets` WRITE;
/*!40000 ALTER TABLE `budgets` DISABLE KEYS */;
INSERT INTO `budgets` VALUES (1,1,7,'Catering',650000.00,'400 guests, 2 menus',2,'2026-12-06 07:08:49'),(2,1,7,'Decoration',250000.00,'Stage and entrance',2,'2026-12-06 07:08:49'),(3,2,9,'Entertainment',120000.00,'Dholki and DJ',3,'2026-12-06 07:08:49'),(4,3,11,'Catering',720000.00,'550 guests',4,'2026-12-06 07:08:49'),(5,3,11,'Venue',40000.00,'Projector and chairs',4,'2026-12-06 07:08:49'),(7,1,8,'Entertainment',25000.00,'speakers and dance stage',2,'2026-12-10 07:34:08');
/*!40000 ALTER TABLE `budgets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `customers`
--

DROP TABLE IF EXISTS `customers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `customers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_customer_branch` (`branch_id`),
  CONSTRAINT `customers_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `customers`
--

LOCK TABLES `customers` WRITE;
/*!40000 ALTER TABLE `customers` DISABLE KEYS */;
INSERT INTO `customers` VALUES (1,1,'Sana Ahmed','0300-1111111','sana@example.com','G-10, Islamabad','2026-12-06 07:08:42'),(2,1,'Usman Ali','0301-2222222','usman@example.com','F-8, Islamabad','2026-12-06 07:08:42'),(3,2,'Hira Noor','0302-3333333','hira@example.com','DHA, Lahore','2026-12-06 07:08:42'),(4,2,'Bilal Khan','0303-4444444','bilal@example.com','Model Town, Lahore','2026-12-06 07:08:42'),(5,3,'Maryam Raza','0304-5555555','maryam@example.com','Gulshan, Karachi','2026-12-06 07:08:42'),(6,3,'Farhan Siddiqui','0305-6666666','farhan@example.com','Defence, Karachi','2026-12-06 07:08:42'),(7,1,'Maha Ahad','0300-3456783','maha@example.com','Islamabad','2026-12-10 07:16:25');
/*!40000 ALTER TABLE `customers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment`
--

DROP TABLE IF EXISTS `equipment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipment` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `total_quantity` int NOT NULL,
  `condition_status` enum('good','needs_repair','out_of_service') NOT NULL DEFAULT 'good',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_equipment_branch` (`branch_id`),
  CONSTRAINT `equipment_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment`
--

LOCK TABLES `equipment` WRITE;
/*!40000 ALTER TABLE `equipment` DISABLE KEYS */;
INSERT INTO `equipment` VALUES (1,1,'Round table (10 seats)','Furniture',60,'good','2026-12-06 07:08:49'),(2,1,'Banquet chair','Furniture',500,'good','2026-12-06 07:08:49'),(3,2,'PA speaker set','Audio',6,'good','2026-12-06 07:08:49'),(4,2,'LED stage light','Lighting',24,'needs_repair','2026-12-06 07:08:49'),(5,3,'Projector','Audio/Visual',3,'good','2026-12-06 07:08:49'),(6,3,'Banquet chair','Furniture',300,'good','2026-12-06 07:08:49');
/*!40000 ALTER TABLE `equipment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipment_allocations`
--

DROP TABLE IF EXISTS `equipment_allocations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipment_allocations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `equipment_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `quantity` int NOT NULL,
  `from_date` date NOT NULL,
  `to_date` date NOT NULL,
  `status` enum('allocated','returned') NOT NULL DEFAULT 'allocated',
  `returned_at` datetime DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_alloc_equipment_dates` (`equipment_id`,`from_date`,`to_date`),
  KEY `idx_alloc_booking` (`booking_id`),
  CONSTRAINT `equipment_allocations_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `equipment_allocations_ibfk_2` FOREIGN KEY (`equipment_id`) REFERENCES `equipment` (`id`),
  CONSTRAINT `equipment_allocations_ibfk_3` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `equipment_allocations_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipment_allocations`
--

LOCK TABLES `equipment_allocations` WRITE;
/*!40000 ALTER TABLE `equipment_allocations` DISABLE KEYS */;
INSERT INTO `equipment_allocations` VALUES (1,1,1,1,40,'2026-07-08','2026-07-10','returned','2026-07-10 12:08:49',NULL,'2026-12-06 07:08:49'),(3,1,2,7,400,'2026-12-10','2026-12-12','allocated',NULL,NULL,'2026-12-06 07:08:49'),(4,2,3,9,4,'2026-12-16','2026-12-16','allocated',NULL,NULL,'2026-12-06 07:08:49'),(5,3,5,11,2,'2026-12-20','2026-12-22','allocated',NULL,NULL,'2026-12-06 07:08:49'),(6,3,6,11,280,'2026-12-20','2026-12-22','allocated',NULL,NULL,'2026-12-06 07:08:49');
/*!40000 ALTER TABLE `equipment_allocations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `expenses`
--

DROP TABLE IF EXISTS `expenses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `expenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `category` varchar(50) NOT NULL,
  `description` varchar(255) NOT NULL,
  `amount` decimal(12,2) NOT NULL,
  `expense_date` date NOT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  KEY `idx_expense_booking` (`booking_id`),
  KEY `idx_expense_branch_date` (`branch_id`,`expense_date`),
  CONSTRAINT `expenses_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `expenses_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `expenses_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `expenses`
--

LOCK TABLES `expenses` WRITE;
/*!40000 ALTER TABLE `expenses` DISABLE KEYS */;
INSERT INTO `expenses` VALUES (1,1,1,'Transport','Equipment truck rental',18000.00,'2026-07-08',2,'2026-12-06 07:08:49'),(2,1,2,'Utilities','Extra AC and electricity',12000.00,'2026-08-08',2,'2026-12-06 07:08:49'),(3,2,3,'Staff','Overtime for evening staff',15000.00,'2026-09-07',3,'2026-12-06 07:08:49'),(4,3,4,'Vendor payment','Advance to Coastal Decor',150000.00,'2026-10-05',4,'2026-12-06 07:08:49'),(5,2,5,'Equipment','Light bulb replacement',9500.00,'2026-11-05',3,'2026-12-06 07:08:49'),(6,1,7,'Vendor payment','Advance to Royal Caterers',300000.00,'2026-11-26',2,'2026-12-06 07:08:49'),(7,1,7,'Transport','Equipment truck rental',18000.00,'2026-12-04',2,'2026-12-06 07:08:49');
/*!40000 ALTER TABLE `expenses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `type` enum('customer','vendor') NOT NULL DEFAULT 'customer',
  `vendor_id` int DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `method` enum('cash','bank_transfer','card','cheque') NOT NULL,
  `payment_date` date NOT NULL,
  `status` enum('paid','partial','pending','overdue') NOT NULL DEFAULT 'paid',
  `reference` varchar(100) DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `vendor_id` (`vendor_id`),
  KEY `created_by` (`created_by`),
  KEY `idx_payment_booking` (`booking_id`),
  KEY `idx_payment_branch_date` (`branch_id`,`payment_date`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_ibfk_3` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`),
  CONSTRAINT `payments_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,1,'customer',NULL,250000.00,'bank_transfer','2026-07-04','paid','TRX-1001',2,'2026-12-06 07:08:49'),(2,1,2,'customer',NULL,80000.00,'cash','2026-08-03','paid',NULL,2,'2026-12-06 07:08:49'),(3,2,3,'customer',NULL,150000.00,'card','2026-09-02','paid',NULL,3,'2026-12-06 07:08:49'),(4,3,4,'customer',NULL,300000.00,'bank_transfer','2026-10-02','paid','TRX-1004',4,'2026-12-06 07:08:49'),(5,2,5,'customer',NULL,180000.00,'cheque','2026-11-01','paid','CHQ-552',3,'2026-12-06 07:08:49'),(6,1,6,'customer',NULL,250000.00,'cash','2026-11-21','paid',NULL,2,'2026-12-06 07:08:49'),(7,1,7,'customer',NULL,150000.00,'bank_transfer','2026-11-16','paid','TRX-1007',2,'2026-12-06 07:08:49'),(8,1,7,'customer',NULL,100000.00,'cash','2026-12-03','partial',NULL,2,'2026-12-06 07:08:49'),(9,2,9,'customer',NULL,90000.00,'cash','2026-12-02','paid',NULL,3,'2026-12-06 07:08:49'),(10,3,11,'customer',NULL,200000.00,'card','2026-12-04','pending',NULL,4,'2026-12-06 07:08:49'),(11,1,7,'vendor',1,300000.00,'bank_transfer','2026-11-26','paid','TRX-V-01',2,'2026-12-06 07:08:49'),(12,3,4,'vendor',6,150000.00,'cash','2026-10-05','paid',NULL,4,'2026-12-06 07:08:49');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (2,'branch_admin'),(3,'branch_user'),(1,'super_admin');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff`
--

DROP TABLE IF EXISTS `staff`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `position` varchar(50) NOT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `idx_staff_branch` (`branch_id`),
  CONSTRAINT `staff_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff`
--

LOCK TABLES `staff` WRITE;
/*!40000 ALTER TABLE `staff` DISABLE KEYS */;
INSERT INTO `staff` VALUES (1,1,'Ayesha Khan','ayesha@venue.com','0300-1234567','Manager','active','2026-12-06 07:08:49'),(2,1,'Bilal Ahmed','bilal@venue.com','0311-7654321','Event Coordinator','active','2026-12-06 07:08:49'),(3,1,'Sana Malik','sana@venue.com','0322-1112223','Receptionist','active','2026-12-06 07:08:49'),(4,2,'Hamza Tariq','hamza@venue.com','0333-2223334','Manager','active','2026-12-06 07:08:49'),(5,2,'Noor Fatima','noor@venue.com','0344-3334445','Event Coordinator','active','2026-12-06 07:08:49'),(6,3,'Zara Sheikh','zara@venue.com','0355-4445556','Manager','active','2026-12-06 07:08:49'),(7,3,'Tariq Hussain','tariq@venue.com','0366-5556667','Technician','active','2026-12-06 07:08:49');
/*!40000 ALTER TABLE `staff` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `staff_assignments`
--

DROP TABLE IF EXISTS `staff_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `staff_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `staff_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `role` varchar(100) NOT NULL,
  `assignment_date` date NOT NULL,
  `shift` enum('morning','evening','full_day') NOT NULL DEFAULT 'full_day',
  `status` enum('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `idx_sa_booking` (`booking_id`),
  KEY `idx_sa_staff_date` (`staff_id`,`assignment_date`),
  CONSTRAINT `staff_assignments_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `staff_assignments_ibfk_2` FOREIGN KEY (`staff_id`) REFERENCES `staff` (`id`),
  CONSTRAINT `staff_assignments_ibfk_3` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staff_assignments`
--

LOCK TABLES `staff_assignments` WRITE;
/*!40000 ALTER TABLE `staff_assignments` DISABLE KEYS */;
INSERT INTO `staff_assignments` VALUES (1,1,1,7,'Event supervisor','2026-12-11','full_day','confirmed','2026-12-06 07:08:49'),(2,1,2,7,'Guest coordination','2026-12-11','evening','confirmed','2026-12-06 07:08:49'),(3,1,3,8,'Registration desk','2026-12-14','morning','pending','2026-12-06 07:08:49'),(4,2,5,9,'Event coordinator','2026-12-16','evening','confirmed','2026-12-06 07:08:49'),(5,3,7,11,'AV technician','2026-12-21','full_day','pending','2026-12-06 07:08:49');
/*!40000 ALTER TABLE `staff_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role_id` int NOT NULL,
  `branch_id` int DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `failed_attempts` int NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`),
  KEY `branch_id` (`branch_id`),
  CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`),
  CONSTRAINT `users_ibfk_2` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Manahil Malik','super@venue.com',NULL,'$2a$10$h6oiVSV9xzfG.JiqAKNaBuuFfE.rX0q1klnk6P4Gj6aGe3EqZwgFm',1,NULL,1,0,NULL,'2026-12-06 07:08:42'),(2,'Ayesha Khan','branch@venue.com',NULL,'$2a$10$h6oiVSV9xzfG.JiqAKNaBuuFfE.rX0q1klnk6P4Gj6aGe3EqZwgFm',2,1,1,0,NULL,'2026-12-06 07:08:42'),(3,'Hamza Tariq','lahore@venue.com',NULL,'$2a$10$h6oiVSV9xzfG.JiqAKNaBuuFfE.rX0q1klnk6P4Gj6aGe3EqZwgFm',2,2,1,0,NULL,'2026-12-06 07:08:42'),(4,'Zara Sheikh','karachi@venue.com',NULL,'$2a$10$h6oiVSV9xzfG.JiqAKNaBuuFfE.rX0q1klnk6P4Gj6aGe3EqZwgFm',2,3,1,0,NULL,'2026-12-06 07:08:42'),(5,'Bilal Ahmed','staff@venue.com',NULL,'$2a$10$h6oiVSV9xzfG.JiqAKNaBuuFfE.rX0q1klnk6P4Gj6aGe3EqZwgFm',3,1,1,0,NULL,'2026-12-06 07:08:42');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendor_assignments`
--

DROP TABLE IF EXISTS `vendor_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendor_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `vendor_id` int NOT NULL,
  `booking_id` int NOT NULL,
  `service` varchar(200) NOT NULL,
  `agreed_amount` decimal(12,2) NOT NULL DEFAULT '0.00',
  `status` enum('pending','confirmed','completed','cancelled') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `branch_id` (`branch_id`),
  KEY `idx_va_booking` (`booking_id`),
  KEY `idx_va_vendor` (`vendor_id`),
  CONSTRAINT `vendor_assignments_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `vendor_assignments_ibfk_2` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`),
  CONSTRAINT `vendor_assignments_ibfk_3` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendor_assignments`
--

LOCK TABLES `vendor_assignments` WRITE;
/*!40000 ALTER TABLE `vendor_assignments` DISABLE KEYS */;
INSERT INTO `vendor_assignments` VALUES (1,1,1,7,'Dinner for 400 guests',600000.00,'confirmed','2026-12-06 07:08:49'),(2,1,2,7,'Stage and floral decor',220000.00,'confirmed','2026-12-06 07:08:49'),(3,1,2,1,'Entrance decoration',90000.00,'completed','2026-12-06 07:08:49'),(4,2,3,9,'Photo and video coverage',90000.00,'pending','2026-12-06 07:08:49'),(5,3,5,11,'Dinner for 550 guests',700000.00,'confirmed','2026-12-06 07:08:49'),(6,3,6,4,'Flower entrance',150000.00,'completed','2026-12-06 07:08:49');
/*!40000 ALTER TABLE `vendor_assignments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `vendors`
--

DROP TABLE IF EXISTS `vendors`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vendors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` varchar(50) NOT NULL,
  `contact_person` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `address` varchar(255) DEFAULT NULL,
  `status` enum('active','inactive') NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_vendor_branch` (`branch_id`),
  CONSTRAINT `vendors_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vendors`
--

LOCK TABLES `vendors` WRITE;
/*!40000 ALTER TABLE `vendors` DISABLE KEYS */;
INSERT INTO `vendors` VALUES (1,1,'Royal Caterers','Catering','Imran Shah','0300-1111111','info@royalcaterers.pk','Blue Area, Islamabad','active','2026-12-06 07:08:49'),(2,1,'Bloom Decor','Decoration','Mehwish Ali','0311-2222222','hello@bloomdecor.pk','F-7, Islamabad','active','2026-12-06 07:08:49'),(3,2,'Lens & Light Studio','Photography','Usman Tariq','0322-3333333','book@lensandlight.pk','Gulberg, Lahore','active','2026-12-06 07:08:49'),(4,2,'Melody Sound','Sound & Lighting','Kamran Butt','0333-4444444','rent@melodysound.pk','Model Town, Lahore','inactive','2026-12-06 07:08:49'),(5,3,'Ocean Caterers','Catering','Farah Naz','0344-5555555','info@oceancaterers.pk','Clifton, Karachi','active','2026-12-06 07:08:49'),(6,3,'Coastal Decor','Decoration','Adnan Qureshi','0355-6666666','hello@coastaldecor.pk','Defence, Karachi','active','2026-12-06 07:08:49'),(8,1,'<script>alert(\'XSS Test\')</script>','Catering','Saba','03385964538','saba@example.com','22 Street 56 block D PWD','active','2026-12-10 11:42:30');
/*!40000 ALTER TABLE `vendors` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `venues`
--

DROP TABLE IF EXISTS `venues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `venues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `branch_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `type` enum('wedding_hall','conference_hall','banquet_hall','outdoor') NOT NULL,
  `capacity` int NOT NULL,
  `price_per_event` decimal(12,2) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `status` enum('available','maintenance') NOT NULL DEFAULT 'available',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_venue_branch` (`branch_id`),
  CONSTRAINT `venues_ibfk_1` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `venues`
--

LOCK TABLES `venues` WRITE;
/*!40000 ALTER TABLE `venues` DISABLE KEYS */;
INSERT INTO `venues` VALUES (1,1,'Royal Wedding Hall','wedding_hall',500,250000.00,'Grand hall with stage and chandeliers','available','2026-12-06 07:08:42'),(2,1,'Pearl Conference Hall','conference_hall',150,80000.00,'Modern hall with projector and sound','available','2026-12-06 07:08:42'),(3,2,'Lotus Banquet','banquet_hall',300,150000.00,'Elegant banquet for dinners and parties','available','2026-12-06 07:08:42'),(4,2,'Garden Lawn','outdoor',400,180000.00,'Open lawn with fairy lights','available','2026-12-06 07:08:42'),(5,3,'Sea Breeze Hall','wedding_hall',600,300000.00,'Large hall with sea view','available','2026-12-06 07:08:42'),(6,3,'Skyline Conference Center','conference_hall',200,100000.00,'Business center with meeting rooms','available','2026-12-06 07:08:42');
/*!40000 ALTER TABLE `venues` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'event_venue_db'
--

--
-- Dumping routines for database 'event_venue_db'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10 17:14:32
