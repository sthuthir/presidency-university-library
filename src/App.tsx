import { AnimatePresence } from 'motion/react'
import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useStore } from './data/store'

const Welcome = lazy(() => import('./screens/start/Welcome'))
const Login = lazy(() => import('./screens/start/Login'))
const Onboarding = lazy(() => import('./screens/start/Onboarding'))
const FirstShelf = lazy(() => import('./screens/start/FirstShelf'))
const Home = lazy(() => import('./screens/home/Home'))
const Fines = lazy(() => import('./screens/home/Fines'))
const Profile = lazy(() => import('./screens/home/Profile'))
const Chat = lazy(() => import('./screens/chat/Chat'))
const Explore = lazy(() => import('./screens/explore/Explore'))
const RabbitHole = lazy(() => import('./screens/explore/RabbitHole'))
const EasterEgg = lazy(() => import('./screens/explore/EasterEgg'))
const Search = lazy(() => import('./screens/find/Search'))
const AdvancedSearch = lazy(() => import('./screens/find/AdvancedSearch'))
const BookDetails = lazy(() => import('./screens/find/BookDetails'))
const ShelfDirections = lazy(() => import('./screens/find/ShelfDirections'))
const SemesterKit = lazy(() => import('./screens/study/SemesterKit'))
const CheckMatches = lazy(() => import('./screens/study/CheckMatches'))
const YourKit = lazy(() => import('./screens/study/YourKit'))
const TalkingShelf = lazy(() => import('./screens/study/TalkingShelf'))
const Listen = lazy(() => import('./screens/listen/Listen'))
const Player = lazy(() => import('./screens/listen/Player'))
const Alerts = lazy(() => import('./screens/personal/Alerts'))
const Services = lazy(() => import('./screens/personal/Services'))

/** Screens behind login. New visitors start at Welcome. */
function Private({ children }: { children: ReactNode }) {
  const { signedIn } = useStore()
  return signedIn ? <>{children}</> : <Navigate to="/welcome" replace />
}

export default function App() {
  const location = useLocation()
  const p = (el: ReactNode) => <Private>{el}</Private>
  return (
    <Suspense fallback={<div className="bg-navy" style={{ minHeight: '100dvh' }} />}>
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding/:step" element={p(<Onboarding />)} />
        <Route path="/onboarding" element={<Navigate to="/onboarding/1" replace />} />
        <Route path="/first-shelf" element={p(<FirstShelf />)} />

        <Route path="/" element={p(<Home />)} />
        <Route path="/fines" element={p(<Fines />)} />
        <Route path="/profile" element={p(<Profile />)} />
        <Route path="/chat" element={p(<Chat />)} />

        <Route path="/explore" element={p(<Explore />)} />
        <Route path="/rabbit-hole/:id" element={p(<RabbitHole />)} />
        <Route path="/egg/:id" element={p(<EasterEgg />)} />

        <Route path="/search" element={p(<Search />)} />
        <Route path="/search/advanced" element={p(<AdvancedSearch />)} />
        <Route path="/book/:id" element={p(<BookDetails />)} />
        <Route path="/book/:id/shelf" element={p(<ShelfDirections />)} />

        <Route path="/kit" element={p(<SemesterKit />)} />
        <Route path="/kit/check" element={p(<CheckMatches />)} />
        <Route path="/kit/:id" element={p(<YourKit />)} />
        <Route path="/talking-shelf/:code" element={p(<TalkingShelf />)} />

        <Route path="/listen" element={p(<Listen />)} />
        <Route path="/listen/:id" element={p(<Player />)} />

        <Route path="/alerts" element={p(<Alerts />)} />
        <Route path="/services" element={p(<Services />)} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
    </Suspense>
  )
}
