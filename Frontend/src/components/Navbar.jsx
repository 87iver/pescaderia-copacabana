import "./Navbar.css";
function Navbar({ abrirCarrito, volverBienvenida }) {
    return (
        <nav className="navbar">
            <div className="logo">
                🐟 <span>Pescaderia Copacabana</span>
            </div>
            <div className="nav-links">
                <button onClick = {volverBienvenida}>Inicio</button>
                <button onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}>Menú</button>
                <button onClick={() => {
                    window.location.href = window.location.pathname + '?admin=true'
                }}>
                    🔐 Administrador
                </button>
                <button onClick={abrirCarrito}>
                    🛒 Carrito
                </button>
            </div>
        </nav>
    )
}
export default Navbar