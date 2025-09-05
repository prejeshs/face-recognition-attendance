import { useState } from 'react';
import './App.css';

const uuid = require('uuid');

function App() {
  const [image, setImage] = useState('');
  const [uploadResultMessage, setUploadResultMessage] = useState('Please upload a photo to mark attendance');
  const [visitorName, setVisitorName] = useState('placeholder.jpeg');
  const [isAuth, setAuth] = useState(false);
  const [attendanceLog, setAttendanceLog] = useState([]);

  function sendImage(e) {
    e.preventDefault();
    setVisitorName(image.name);
    const visitorImageName = uuid.v4();

    // ✅ send file directly (no manual headers)
    fetch(`https://squu4qmu30.execute-api.ap-south-1.amazonaws.com/dev/visitors-images-ps/${visitorImageName}.jpg`, {
      method: 'PUT',
      body: image
    }).then(async () => {
      const response = await authenticate(visitorImageName);
      if (response.Message === 'Success') {
        setAuth(true);
        const timestamp = new Date().toLocaleTimeString();
        setUploadResultMessage(`✅ Attendance marked for ${response['firstName']} ${response['lastName']} at ${timestamp}`);

        // log attendance locally
        setAttendanceLog(prev => [
          ...prev,
          {
            name: `${response['firstName']} ${response['lastName']}`,
            time: timestamp,
            status: 'Present'
          }
        ]);
      } else {
        setAuth(false);
        setUploadResultMessage(`❌ Authentication Failed`);
      }
    }).catch(error => {
      setAuth(false);
      setUploadResultMessage(`⚠️ Error in the attendance process, try again later.`);
      console.error(error);
    });
  }

  async function authenticate(visitorImageName) {
    const requestUrl = 'https://squu4qmu30.execute-api.ap-south-1.amazonaws.com/dev/employee?' +
      new URLSearchParams({
        objectKey: `${visitorImageName}.jpg`
      });

    return await fetch(requestUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }
    }).then(response => response.json())
      .then((data) => {
        return data;
      }).catch(error => console.error(error));
  }

  return (
    <div className="App">
      <h1>Smart Attendance System</h1>
      <p>Mark your presence with a single photo</p>

      <form onSubmit={sendImage}>
        <input type='file' accept='image/*' name='image' onChange={e => setImage(e.target.files[0])} />
        <button type='submit'>Mark Attendance</button>
      </form>

      {/* Status Message */}
      <div className={isAuth ? 'success' : 'failure'}>{uploadResultMessage}</div>

      {/* Preview uploaded file */}
      {image && (
        <div style={{ marginTop: '1rem' }}>
          <h3>Preview</h3>
          <img src={URL.createObjectURL(image)} alt='Visitor' height={250} width={250} />
        </div>
      )}

      {/* Attendance Log */}
      {attendanceLog.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Recent Attendance</h3>
          <table border="1" cellPadding="8" style={{ margin: '0 auto', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendanceLog.map((entry, idx) => (
                <tr key={idx}>
                  <td>{entry.name}</td>
                  <td>{entry.time}</td>
                  <td style={{ color: 'green' }}>{entry.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;
