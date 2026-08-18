import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ScenarioProvider } from '../state/ScenarioProvider'
import { LandingPage } from '../features/landing/LandingPage'
import { StudentLayout } from '../features/student/StudentLayout'
import { StudentDashboardPage } from '../features/student/StudentDashboardPage'
import { RestaurantPage } from '../features/student/RestaurantPage'
import { MenuPage } from '../features/student/MenuPage'
import { CustomersPage } from '../features/student/CustomersPage'
import { StaffingPage } from '../features/student/StaffingPage'
import { ExpensesPage } from '../features/student/ExpensesPage'
import { ReviewPage } from '../features/student/ReviewPage'
import { ResultsPage } from '../features/student/ResultsPage'
import { InstructorLayout } from '../features/instructor/InstructorLayout'
import { InstructorDashboardPage } from '../features/instructor/InstructorDashboardPage'
import { ScenariosPage } from '../features/instructor/ScenariosPage'
import { SessionPage } from '../features/instructor/SessionPage'
import { SimulatorPage } from '../features/simulation/SimulatorPage'
import { NotFoundPage } from '../pages/NotFoundPage'

export default function App() {
  return <ScenarioProvider><BrowserRouter><Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/student" element={<StudentLayout />}>
      <Route index element={<StudentDashboardPage />} />
      <Route path="restaurant" element={<RestaurantPage />} />
      <Route path="menu" element={<MenuPage />} />
      <Route path="customers" element={<CustomersPage />} />
      <Route path="staffing" element={<StaffingPage />} />
      <Route path="expenses" element={<ExpensesPage />} />
      <Route path="review" element={<ReviewPage />} />
      <Route path="results" element={<ResultsPage />} />
    </Route>
    <Route path="/instructor" element={<InstructorLayout />}>
      <Route index element={<InstructorDashboardPage />} />
      <Route path="scenarios" element={<ScenariosPage />} />
      <Route path="session/:id" element={<SessionPage />} />
    </Route>
    <Route path="/simulator" element={<SimulatorPage />} />
    <Route path="/start" element={<Navigate replace to="/student/restaurant" />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></BrowserRouter></ScenarioProvider>
}
