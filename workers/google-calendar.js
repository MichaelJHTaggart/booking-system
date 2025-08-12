// Google Calendar Integration
export class GoogleCalendar {
    constructor(env) {
        this.env = env;
    }
    
    async getAccessToken() {
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: this.env.GOOGLE_CLIENT_ID,
                client_secret: this.env.GOOGLE_CLIENT_SECRET,
                refresh_token: this.env.GOOGLE_REFRESH_TOKEN,
                grant_type: 'refresh_token'
            })
        });
        
        const data = await response.json();
        return data.access_token;
    }
    
    async getEvents(date) {
        const accessToken = await this.getAccessToken();
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        
        const response = await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/${this.env.GOOGLE_CALENDAR_ID}/events?` +
            new URLSearchParams({
                timeMin: startOfDay.toISOString(),
                timeMax: endOfDay.toISOString(),
                singleEvents: 'true',
                orderBy: 'startTime'
            }),
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`
                }
            }
        );
        
        const data = await response.json();
        return data.items || [];
    }
    
    async createEvent(eventData) {
        const accessToken = await this.getAccessToken();
        
        const event = {
            summary: `Booking: ${eventData.serviceName}`,
            description: `Customer: ${eventData.customerEmail}`,
            start: {
                dateTime: `${eventData.date}T${eventData.startTime}:00`,
                timeZone: 'America/Denver' // Update to your timezone
            },
            end: {
                dateTime: `${eventData.date}T${eventData.endTime}:00`,
                timeZone: 'America/Denver'
            },
            attendees: [
                { email: eventData.customerEmail }
            ]
        };
        
        const response = await fetch(
            `https://www.googleapis.com/calendar/v3/calendars/${this.env.GOOGLE_CALENDAR_ID}/events`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(event)
            }
        );
        
        const createdEvent = await response.json();
        return createdEvent.id;
    }
}
