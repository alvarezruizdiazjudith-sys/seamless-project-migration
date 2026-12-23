import { useEffect } from "react";
import { useAppState } from "@/lib/storage";
import { useToday } from "@/lib/use-today";
import { PersonalHealth, personalSections } from "./personal-health";
import { READINGS, readingsFor } from "@/lib/library";
import { Link, useLocation } from "@tanstack/react-router";
import { CarePaths, CareDetail } from "./care-paths";
import { ClipboardList, BookOpen, CalendarDays, ChevronLeft } from "lucide-react";
import { Hero, Row } from "../garden";
import { Consultation } from "./consultation";
import { MedicalDirectory } from "./medical-directory";
import { PsychologistDirectory } from "./psychologists";
import { Controls } from "./controls";
import { medicalDirectory, MEDICAL_AREAS } from "@/lib/medical-directory";
import { ReadingList } from "./reading-list";
export function HealthView() {
  const state = useAppState(),
    today = useToday();
  const hash = useLocation({ select: (l) => l.hash });
  useEffect(()=> {
    const [route,id] = hash.split("/");
    const target=route==="consulta"?"consulta-fold":route==="biblioteca"?(id||"biblioteca-fold"):null;
    if(!target)return;
    const frame=requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({block:"start"}));
    return ()=>cancelAnimationFrame(frame);
  },[hash]);
  if (!state?.profile) return null;
  const recommended = readingsFor(state.profile);
  const [route, targetId] = hash.split("/");
  const personal = personalSections.find(s=>s.hash===route);
  if (personal) return <PersonalHealth key={hash} state={state} today={today} page initialSection={personal.section} {...(targetId?{targetId}: {})} />;
  const specialist = route==="especialista" ? medicalDirectory.find(d=>d.id===targetId) : undefined;
  const specialistTopic = specialist && MEDICAL_AREAS.vph.some(([id])=>specialist.areas.includes(id)) ? "vph" : "endometriosis";
  const topic = hash.replace(/^oms-/, "");
  if (topic === "vph" || topic === "endometriosis")
    return <CareDetail key={topic} topic={topic} state={state} today={today} />;
  if (hash === "seguimientos" && state.settings?.discreet) {
    return (
      <div className="stack health-page">
        <Hero title="Salud" caption="Mis seguimientos" flower="crisantemo" />
        <CarePaths profile={state.profile} />
        <div className="inset-list">
          <Link className="row-link" to="/salud">
            <Row icon={<CalendarDays />} title="Mi agenda" caption="Turnos y controles" />
          </Link>
          <MedicalDirectory context="health" />
          <PsychologistDirectory context="health" />
        </div>
        <PersonalHealth state={state} today={today} tiles />
      </div>
    );
  }
  return (
    <div className="stack health-page">
      <Link className="agenda-back" to={state.settings?.discreet ? "/salud" : "/"} hash={state.settings?.discreet ? "seguimientos" : ""}>
        <ChevronLeft aria-hidden size={20} />
        {state.settings?.discreet ? "Salud" : "Hoy"}
      </Link>
      <Hero title="Mi agenda" caption="Estudios y consultas" flower="crisantemo" />
      {route==="control" && targetId && <Link to="/salud" className="home-section-link">Ver todos mis controles</Link>}
      <Controls state={state} today={today} {...(route==="control" && targetId?{targetId}: {})} />
      <PersonalHealth state={state} today={today} tiles />
      <div className="inset-list"><MedicalDirectory context={specialist ? specialistTopic : "health"} {...(specialist ? {launchId:specialist.id} : {})} /></div>
      <div className="inset-list health-tools">
        <details id="consulta-fold" className="fold" open={route==="consulta"?true:undefined}>
          <summary>
            <ClipboardList aria-hidden />
            Preparar mi consulta
          </summary>
          <Consultation state={state} today={today} />
        </details>
        <details id="biblioteca-fold" className="fold" open={route==="biblioteca"?true:undefined}>
          <summary>
            <BookOpen aria-hidden />
            Biblioteca de salud
          </summary>
          <ReadingList readings={[...recommended, ...READINGS.filter(r => !recommended.some(x => x.id === r.id))]} />
        </details>
      </div>
    </div>
  );
}
