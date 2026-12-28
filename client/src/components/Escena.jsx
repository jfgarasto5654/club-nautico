import { useState } from 'react';

// Fondo de las portadas. Si existe client/public/portada.jpg muestra esa foto; si no, las velas.
export default function Escena() {
  const [hayFoto, setHayFoto] = useState(false);

  return (
    <div className={hayFoto ? 'escena escena-con-foto' : 'escena'} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice">
        <path fill="#10505d" d="M1010-140C1130 180 1200 480 1215 800L640 760C800 480 930 180 1010-140z" />
        <path fill="#17697a" d="M1035-140C1240 120 1390 430 1450 770L1240 800C1225 480 1160 160 1035-140z" />
        <path fill="#1a7181" fillOpacity=".8" d="M560-60C440 220 370 500 360 800L900 770C770 520 640 240 560-60z" />
        <path fill="#135b69" d="M538-60C360 180 220 470 170 780L336 800C346 500 420 210 538-60z" />
        <path fill="#0d4d5a" d="M0 715C270 660 530 660 800 715S1330 770 1600 715V900H0z" />
        <path fill="#0b5d69" d="M0 775C270 830 530 830 800 775S1330 720 1600 775V900H0z" />
        <path fill="#0b7480" d="M0 845C270 800 530 800 800 845S1330 890 1600 845V900H0z" />
      </svg>
      <img
        src="/portada.jpg"
        alt=""
        className="escena-foto"
        onLoad={() => setHayFoto(true)}
      />
    </div>
  );
}
