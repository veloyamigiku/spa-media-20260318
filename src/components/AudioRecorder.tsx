import { useRef, useState } from 'react'

const AudioRecorder = () => {

  const [isRecording, setIsRecording] = useState(false)
  const [audioURL, setAudioURL] = useState('')

  const mediaRecorderRef = useRef<MediaRecorder>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    try {

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      })

      mediaRecorderRef.current = new MediaRecorder(stream)
      audioChunksRef.current = []

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(
          audioChunksRef.current,
        {
          type: 'audio/webm'
        })
        const url = URL.createObjectURL(audioBlob)
        setAudioURL(url)
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorderRef.current.start()
      setIsRecording(true)
    } catch (err) {
      console.error('マイクのアクセスに失敗しました:', err)
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
  }
  
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h2>Audio Recorder</h2>
      <div>
        {
          !isRecording ? (
            <button onClick={startRecording}>録音開始</button>
          ) : (
            <button onClick={stopRecording} style={{ color: 'red' }}>録音停止</button>
          )
        }
      </div>

      {
        audioURL && (
          <div style={{ marginTop: '20px'}}>
            <p>録音結果:</p>
            <audio src={audioURL} controls />
            <br />
            <a href={audioURL} download='recording.webm'>ダウンロード</a>
          </div>
        )}
    </div>
  )

}

export default AudioRecorder
