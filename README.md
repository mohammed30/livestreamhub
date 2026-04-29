# LiveStreamHub 🎥

LiveStreamHub is a high-performance, real-time video conferencing and live streaming platform designed for low-latency communication. It features a modern dashboard for monitoring active rooms and participants, ensuring a seamless user experience for both broadcasters and viewers.

## 🚀 Key Features

- **Real-time Video & Audio**: Powered by WebRTC via LiveKit for ultra-low latency.
- **Active Rooms Dashboard**: Live monitoring of ongoing sessions and participant counts on the landing page.
- **Modern UI/UX**: Premium design with glassmorphism effects, smooth transitions, and responsive grid layouts.
- **Optimized Performance**: Non-blocking media initialization and fast connection handshakes.
- **Auto-Cleanup**: Intelligent handling of participant connection lifecycles to prevent ghosting.

## 🛠 Technology Stack

### Backend
- **Java 17+** with **Spring Boot 3.2.5**
- **LiveKit Server SDK**: For token generation and room management.
- **Spring Security**: For secure API access.
- **Maven**: For dependency management.

### Frontend
- **Angular 17+**
- **LiveKit JS SDK**: For WebRTC connection and media handling.
- **Vanilla CSS**: Custom modern design system.
- **RxJS**: For real-time state management and polling.

### Infrastructure
- **LiveKit Server**: Running in Docker for high-scale WebRTC orchestration.
- **PostgreSQL**: For persistent data (optional/configurable).
- **Docker & Docker Compose**: For easy environment setup.

## 🏁 Getting Started

### Prerequisites
- Docker & Docker Compose
- Java JDK 17+
- Node.js & npm

### Setup Instructions

1. **Start LiveKit Infrastructure**:
   ```bash
   docker-compose up -d
   ```

2. **Run the Backend**:
   ```bash
   cd backend
   mvn spring-boot:run
   ```

3. **Run the Frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```

4. **Access the App**:
   Open `http://localhost:4200` in your browser.

## 📜 License
MIT License - feel free to use and modify for your own projects.
