"use client";
import { useParams } from "next/navigation";
import LokaldripApp from "@/components/LokaldripApp";
const allowed = ["explorer","favoris","vendre","messages","compte","admin"];
export default function SectionPage(){ const params=useParams<{section:string}>(); const section=params.section; if(!allowed.includes(section)) return <main className="wrap"><h1>Page introuvable</h1><a href="/">Retour à l’accueil</a></main>; return <LokaldripApp page={section}/>; }
