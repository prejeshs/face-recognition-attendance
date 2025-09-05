import boto3
import json
import uuid
from datetime import datetime

s3 = boto3.client('s3')
rekognition = boto3.client('rekognition', region_name='ap-south-1')

dynamodb = boto3.resource('dynamodb', region_name='ap-south-1')
employeeTable = dynamodb.Table('employee')

# ✅ New attendance table
attendanceTable = dynamodb.Table('attendance')

bucketName = 'visitors-images-ps'

def lambda_handler(event, context):
    print(event)
    
    objectKey = event['queryStringParameters'].get('objectKey')
    if not objectKey:
        return buildResponse(400, {'Message': 'Missing objectKey in query parameters'})
    
    try:
        # Get the uploaded file from S3
        s3_obj = s3.get_object(Bucket=bucketName, Key=objectKey)
        image_bytes = s3_obj['Body'].read()
    except s3.exceptions.NoSuchKey:
        return buildResponse(404, {'Message': f'File {objectKey} not found in S3'})
    except Exception as e:
        return buildResponse(500, {'Message': f'Error fetching file: {str(e)}'})
    
    try:
        # Rekognition search
        response = rekognition.search_faces_by_image(
            CollectionId='employees',
            Image={'Bytes': image_bytes}
        )
        
        for match in response.get('FaceMatches', []):
            face_id = match['Face']['FaceId']
            print(face_id, match['Face']['Confidence'])
            
            face = employeeTable.get_item(Key={'rekognitionId': face_id})
            if 'Item' in face:
                employee = face['Item']
                print('Person found:', employee)

                # ✅ Insert attendance log
                attendanceTable.put_item(
                    Item={
                        'attendanceId': str(uuid.uuid4()),
                        'rekognitionId': face_id,
                        'firstName': employee['firstName'],
                        'lastName': employee['lastName'],
                        'timestamp': datetime.utcnow().isoformat(),
                        'status': 'Present'
                    }
                )

                return buildResponse(200, {
                    'Message': 'Success',
                    'firstName': employee['firstName'],
                    'lastName': employee['lastName']
                })
        
        print('Person could not be recognized')
        return buildResponse(403, {'Message': 'Person not found'})
    
    except Exception as e:
        print('Error in Rekognition:', e)
        return buildResponse(500, {'Message': f'Error processing image: {str(e)}'})

def buildResponse(statusCode, body=None):
    response = {
        'statusCode': statusCode,
        'headers': {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        }
    }
    if body is not None:
        response['body'] = json.dumps(body)
    return response
