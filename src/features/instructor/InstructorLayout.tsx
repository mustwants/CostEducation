import { NavLink, Outlet } from 'react-router-dom'
import { DemoStamp } from '../../components/PageElements'

export function InstructorLayout() {
  return <div className="instructor-shell"><header className="instructor-header"><NavLink className="brand inverse" to="/"><span>CE</span><b>CostEducation</b></NavLink><nav aria-label="Instructor navigation"><NavLink end to="/instructor">Dashboard</NavLink><NavLink to="/instructor/scenarios">Scenarios</NavLink><NavLink to="/instructor/session/demo-session">Live session</NavLink><NavLink to="/student">Student view</NavLink></nav><DemoStamp /></header><main><Outlet /></main><footer className="app-footer">Instructor foundation · Local demo controls only · Production authority must come from server-owned roles and database policies.</footer></div>
}
