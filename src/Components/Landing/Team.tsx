import { motion } from "framer-motion";
import ArcadeSky from "./ArcadeSky";
import PixelWorld from "./PixelWorld";
import AaravPic from "@images/Exec/aarav2026.jpg";
import AndrewPic from "@images/Exec/andrew2026.jpg";
import AnjanaPic from "@images/Exec/anjana2026.jpeg";
import DanahPic from "@images/Exec/danah2026.png";
import FelixPic from "@images/Exec/felix2026.jpg";
import JuliaPic from "@images/Exec/julia2026.jpeg";
import MarcoPic from "@images/Exec/marco2026.jpg";
import MaxPic from "@images/Exec/max2026.jpg";
import NnamdiPic from "@images/Exec/nnamdi2026.jpeg";
import RaydenPic from "@images/Exec/rayden2026.jpg";
import SophiaPic from "@images/Exec/sophia2026.jpeg";
import TonfaiPic from "@images/Exec/tonfai2026.jpg";
import TrevonPic from "@images/Exec/trevon2026.jpg";

const people = [
  { name: "Anjana Radha", role: "President", imageUrl: AnjanaPic, linkedin: "https://www.linkedin.com/in/anjana-radha-a68159215" },
  { name: "Rayden Yap", role: "VP of External Affairs", imageUrl: RaydenPic, linkedin: "https://www.linkedin.com/in/raydenyap" },
  { name: "Max Scharf", role: "VP of Programming", imageUrl: MaxPic, linkedin: "https://www.linkedin.com/in/max-scharf" },
  { name: "Aarav Jalan", role: "VP of Technology", imageUrl: AaravPic, linkedin: "https://www.linkedin.com/in/aaravjalan" },
  { name: "Felix Yang", role: "VP of Technology", imageUrl: FelixPic, linkedin: "https://www.linkedin.com/in/felix-yang-03282a272" },
  { name: "Danah Ansari", role: "VP of Internal Affairs", imageUrl: DanahPic, linkedin: "https://www.linkedin.com/in/danah-ansari" },
  { name: "Andrew Tieu", role: "VP of Recruitment", imageUrl: AndrewPic, linkedin: "https://www.linkedin.com/in/andrew-tieu-b772a1312" },
  { name: "Tonfai Nokhong", role: "VP of Marketing", imageUrl: TonfaiPic, linkedin: "https://www.linkedin.com/in/tonfai-nokhong" },
  { name: "Julia Zhao", role: "VP of Marketing", imageUrl: JuliaPic, linkedin: "https://www.linkedin.com/in/julia-zhao123" },
  { name: "Trevon Pyles", role: "VP of DEI", imageUrl: TrevonPic, linkedin: "https://www.linkedin.com/in/trevonpyles" },
  { name: "Sophia Myint", role: "VP of Pledge Experience", imageUrl: SophiaPic, linkedin: "https://www.linkedin.com/in/sophiamyint" },
  { name: "Marco Hartono", role: "VP of Member Experience", imageUrl: MarcoPic, linkedin: "https://www.linkedin.com/in/marco-hartono" },
  { name: "Nnamdi Nwosu", role: "VP of Finance", imageUrl: NnamdiPic, linkedin: "https://linkedin.com/in/nnamdi-nwosu1" },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();
}

function Team() {
  const naturalSpring = {
    type: "spring" as const,
    stiffness: 150,
    damping: 20,
    mass: 0.8,
  };

  const renderPerson = (person: any, idx: number, rowIdx: number) => (
    <motion.li
      key={person.name}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ ...naturalSpring, delay: (rowIdx * 0.1) + (idx * 0.05) }}
      whileHover={{
        y: -4,
        transition: { type: "spring", stiffness: 300, damping: 25 }
      }}
      className="studio-person group"
    >
      <a
        href={person.linkedin}
        target="_blank"
        rel="noopener noreferrer"
        className="block"
      >
        <div className="relative overflow-hidden rounded-3xl bg-slate-200 shadow-md ring-0 ring-blue-500/0 transition-all duration-300 group-hover:shadow-2xl group-hover:ring-4 group-hover:ring-blue-500/50">
          {person.imageUrl ? (
            <img
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
              src={person.imageUrl}
              alt={person.name}
            />
          ) : (
            <div
              className="flex aspect-[4/5] w-full items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-500 text-4xl font-bold tracking-wide text-white"
              aria-hidden="true"
            >
              {initials(person.name)}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        <div className="mt-6 text-center">
          <h3 className="studio-hover-title text-lg font-bold leading-7 tracking-tight text-slate-900 transition-colors">
            {person.name}
          </h3>
          <p className="text-sm font-semibold leading-6 text-blue-600 uppercase tracking-wider">
            {person.role}
          </p>
        </div>
      </a>
    </motion.li>
  );

  return (
    <div id="team" className="studio-team studio-section relative bg-slate-50 py-24 sm:py-32 overflow-hidden">
      <ArcadeSky phase={1} />
      <PixelWorld scene="forest" />
      <div className="mx-auto max-w-7xl px-6 lg:px-8">

        <div className="mx-auto max-w-2xl text-center mb-20">
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl"
          >
            <span className="bg-gradient-to-r from-blue-700 to-indigo-500 bg-clip-text text-transparent">Leadership</span>
          </motion.h2>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            Our leadership team supports an inclusive,
            supportive experience for all members.
          </p>
        </div>

        <ul role="list" className="studio-team-grid">{people.map((person, index) => renderPerson(person, index, 0))}</ul>
      </div>
    </div>
  );
}

export default Team;
