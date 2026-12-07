import Aurora from './Aurora'
import BrandMark from './BrandMark'
import ThemeToggle from './ThemeToggle'
import TranslateForm from './TranslateForm'
import './TranslateApp.css'

export default function TranslateApp() {
  return (
    <>
      <Aurora />
      <div className="app">
        <div className="app__topbar">
          <BrandMark />
          <ThemeToggle />
        </div>
        <header className="app__header enter">
          <h1 className="app__title">Poliglota</h1>
          <p className="app__subtitle">Traduza entre português, inglês e francês em um toque.</p>
        </header>
        <main className="app__main">
          <TranslateForm />
        </main>
        <footer className="app__footer">Traduções fornecidas pelo MyMemory.</footer>
      </div>
    </>
  )
}
