// HTML for recording
// <button id="recordButton">Record</button>
// <audio id="audioPlayback" controls></audio>

let mediaRecorder;
let audioChunks = [];

document.getElementById('recordButton').onclick = async () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.stop();
        document.getElementById('recordButton').textContent = "Record";
    } else {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        mediaRecorder.start();
        document.getElementById('recordButton').textContent = "Stop Recording";

        mediaRecorder.ondataavailable = event => {
            audioChunks.push(event.data);
        };

        mediaRecorder.onstop = async () => {
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            audioChunks = []; // Clear for next recording

            const audioUrl = URL.createObjectURL(audioBlob);
            document.getElementById('audioPlayback').src = audioUrl;

            // Send to backend
            const formData = new FormData();
            formData.append('audio_file', audioBlob, 'recording.wav');

            const response = await fetch('/process_audio', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            console.log(result);
            // Play AI's empathetic response
            if (result.ai_audio_url) {
                const aiAudio = new Audio(result.ai_audio_url);
                aiAudio.play();
            }
            // Display feedback
            document.getElementById('feedbackDisplay').textContent = result.feedback;
        };
    }
};