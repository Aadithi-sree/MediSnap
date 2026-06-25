import { Alarm, Assessment, Notifications, ReceiptLong, Security, Storage } from "@mui/icons-material"
import { Box, Button, Card, CardContent, Container, Typography } from "@mui/material"
import React, { useEffect, useRef } from "react"
import { useNavigate } from "react-router-dom"
import { useAuthStore } from "@/store/authStore"

const MediSnapHomePage = () => {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  const features = [
    {
      title: "Prescription Analysis",
      desc: "Analyze prescriptions and extract important medical data.",
      icon: <ReceiptLong />,
      color: "#E6EFFF",
    },
    {
      title: "Store Prescriptions",
      desc: "Easily store and access all your prescriptions in one place.",
      icon: <Storage />,
      color: "#E6EFFF",
    },
    {
      title: "Medication Reminders",
      desc: "Set smart reminders for when to take your medications.",
      icon: <Alarm />,
      color: "#E6EFFF",
    },
    {
      title: "Medical Report Analysis",
      desc: "Analyze blood tests, X-rays and other reports intelligently.",
      icon: <Assessment />,
      color: "#E6EFFF",
    },
  ]

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current
    if (!scrollContainer) return
    let direction = "right-to-left" as "right-to-left" | "left-to-right"
    let animationId: number
    const animate = () => {
      const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth
      if (direction === "right-to-left") {
        scrollContainer.scrollLeft += 1
        if (scrollContainer.scrollLeft >= maxScroll - 1) direction = "left-to-right"
      } else {
        scrollContainer.scrollLeft -= 1
        if (scrollContainer.scrollLeft <= 1) direction = "right-to-left"
      }
      animationId = requestAnimationFrame(animate)
    }
    animationId = requestAnimationFrame(animate)
    const handleMouseEnter = () => cancelAnimationFrame(animationId)
    const handleMouseLeave = () => {
      animationId = requestAnimationFrame(animate)
    }
    scrollContainer.addEventListener("mouseenter", handleMouseEnter)
    scrollContainer.addEventListener("mouseleave", handleMouseLeave)
    return () => {
      cancelAnimationFrame(animationId)
      scrollContainer.removeEventListener("mouseenter", handleMouseEnter)
      scrollContainer.removeEventListener("mouseleave", handleMouseLeave)
    }
  }, [])

  return (
    <Box
      sx={{
        bgcolor: "background.default",
        color: "text.primary",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        px: { xs: 2, sm: 3, md: 4 },
        pt: { xs: 6, sm: 8, md: 10 },
      }}
    >
      <Typography
        variant="h2"
        fontWeight="bold"
        align="center"
        gutterBottom
        sx={{ color: "primary.main", mb: 3, fontSize: { xs: "2.5rem", sm: "3.5rem", md: "4rem" } }}
      >
        MediSnap
      </Typography>

      <Typography variant="h6" align="center" mb={4} sx={{ color: "text.secondary" }}>
        Snap a prescription, track with precision.
      </Typography>

      <Typography align="center" sx={{ mb: 5, px: 1, maxWidth: 700, color: "text.secondary", lineHeight: 1.6 }}>
        Our app is dedicated to simplifying healthcare management by providing an intuitive platform to store
        prescriptions, track medications, and access reliable medical information.
      </Typography>

      <Box display="flex" gap={4} mb={6} sx={{ color: "primary.main" }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <Notifications sx={{ fontSize: 36 }} />
          <Typography variant="body1" sx={{ color: "text.secondary" }}>
            Smart Alerts
          </Typography>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1 }}>
          <Security sx={{ fontSize: 36 }} />
          <Typography variant="body1" sx={{ color: "text.secondary" }}>
            Secure Data
          </Typography>
        </Box>
      </Box>

      <Button
        variant="contained"
        sx={{ borderRadius: 6, fontWeight: "bold", px: 6, py: 2, mb: 8, textTransform: "none", fontSize: "1.1rem" }}
        onClick={() => navigate(user ? "/upload" : "/login")}
      >
        {user ? "Go to Dashboard" : "Get Started"}
      </Button>

      <Box sx={{ width: "100%", mb: 8 }}>
        <Typography variant="h4" fontWeight="bold" align="center" sx={{ mb: 5, mt: 2, color: "text.primary" }}>
          Key Features
        </Typography>
        <Container maxWidth="sm">
          <Box
            ref={scrollContainerRef}
            sx={{
              display: "flex",
              gap: 3,
              overflowX: "auto",
              px: 2,
              py: 3,
              "&::-webkit-scrollbar": { height: 6 },
              scrollBehavior: "smooth",
            }}
          >
            {features.map((feature, index) => (
              <Card
                key={index}
                sx={{
                  minWidth: 260,
                  maxWidth: 260,
                  height: 280,
                  display: "flex",
                  flexDirection: "column",
                  bgcolor: "background.paper",
                  borderRadius: 4,
                  flex: "0 0 auto",
                }}
              >
                <CardContent
                  sx={{
                    p: 3,
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 120,
                      height: 120,
                      borderRadius: "50%",
                      backgroundColor: feature.color,
                      mb: 3,
                      color: "primary.main",
                      fontSize: 64,
                    }}
                  >
                    {feature.icon}
                  </Box>
                  <Typography gutterBottom variant="h6" fontWeight="600" align="center">
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" align="center" sx={{ color: "text.secondary", lineHeight: 1.6 }}>
                    {feature.desc}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Container>
      </Box>
    </Box>
  )
}

export default MediSnapHomePage
