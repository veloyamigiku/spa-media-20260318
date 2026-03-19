import { useRef, useState } from 'react'

import sample from '../assets/sample.flac'


const MockAudioRecorder = () => {

  const [isRecording, setIsRecording] = useState(false)
  const [audioURL, setAudioURL] = useState('')

  const audioRef = useRef<HTMLAudioElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder>(null)
  const audioChunksRef = useRef<Blob[]>([])

  const startRecording = async () => {
    if (!audioRef.current) {
      console.log('audioRef is null.')
      return
    }

    if (!audioContextRef.current) {
      audioContextRef.current = new window.AudioContext()
    }

    const ctx = audioContextRef.current
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    const source = ctx.createMediaElementSource(audioRef.current)
    const destination = ctx.createMediaStreamDestination()

    source.connect(destination)
    source.connect(ctx.destination)

    const stream = destination.stream

    try {
      /*const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true
        }
      })*/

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
      audioRef.current.play()
    } catch (err) {
      console.error('マイクのアクセスに失敗しました:', err)
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    setIsRecording(false)
    // 未検証
    audioContextRef.current?.close()
  }
  
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h2>Audio Recorder</h2>
      <audio
        ref={audioRef}
        src={sample}
        controls
        crossOrigin='anonymous'
        style={{ width: '100%' }} />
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

export default MockAudioRecorder
