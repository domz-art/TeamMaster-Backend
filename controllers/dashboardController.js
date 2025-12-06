// controllers/dashboardController.js
const DashboardModel = require('../Models/dashboardModel');

// GET /dashboard
// Coach view: upcoming events + availability summary
exports.getCoachDashboard = async (req, res) => {
  try {
    const coachId = req.user.id; // from auth middleware

    // 1) Get all teams where this user is a coach
    const teams = await DashboardModel.getCoachTeams(coachId);
    const teamIds = teams.map((t) => t.id);

    if (!teamIds.length) {
      return res.json({
        upcoming_events: [],
        recent_results: []
      });
    }

    // 2) Get upcoming events for these teams
    const events = await DashboardModel.getUpcomingEventsForTeams(teamIds);

    // 3) For each event, get availability summary
    const upcomingEventsWithSummary = [];
    for (const ev of events) {
      const summary = await DashboardModel.getAvailabilitySummaryForEvent(ev.id);

      // Find team name for this event
      const team = teams.find((t) => t.id === ev.team_id);

      upcomingEventsWithSummary.push({
        id: ev.id,
        team_id: ev.team_id,
        team_name: team ? team.name : null,
        type: ev.type,
        title: ev.title,
        date: ev.date,
        time: ev.time,
        location: ev.location,
        availability_summary: summary
      });
    }

    // 4) recent_results: left empty for now (you can add stats later)
    res.json({
      upcoming_events: upcomingEventsWithSummary,
      recent_results: []
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
