# Serverless Attendance System Using Face Recognition

## 📖 Overview
This project is a **real-time attendance system** that uses **AWS Rekognition** to identify employees and mark attendance.  
Users upload an image via a web interface, which is processed through serverless AWS services.  

---

## ⚙️ System Architecture
- **Frontend**: React.js web app (hosted on S3)
- **Storage**: Amazon S3 for visitor images
- **Backend**: AWS Lambda functions triggered by API Gateway
- **Recognition**: Amazon Rekognition for face matching
- **Database**: DynamoDB to store employee info and attendance logs
- **Authentication**: (Planned) AWS Cognito for secure login
- **Monitoring**: AWS CloudWatch

---

## 🔄 Workflow
1. User captures or uploads an image through the web app.  
2. Image is uploaded to S3 via API Gateway.  
3. Lambda triggers **Rekognition** to search against an employee collection.  
4. If a match is found, attendance is logged in DynamoDB with a timestamp.  
5. Frontend displays the authentication/attendance result.  

---

## 📊 Features
- Face detection and recognition  
- Attendance logging with timestamp  
- Attendance status displayed on frontend  
- Hosted as a static site on S3   

---

## 🚀 Deployment
### Frontend
- React app built with `npm run build`  
- Deployed to **Amazon S3 static hosting**

### Backend
- AWS Lambda + API Gateway  
- DynamoDB for employee & attendance data  
- Rekognition for facial recognition 
