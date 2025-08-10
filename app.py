# app.py
from flask import Flask, render_template, request, jsonify
import pandas as pd
from datetime import datetime
import os

app = Flask(__name__)

# Load and process the data
def load_data():
    # Path to the data file
    # In a real application, this would be a database
    csv_data = os.path.join(os.path.dirname(__file__), 'static', 'data', 'places.csv')
    
    # Load the data
    df = pd.read_csv(csv_data)
    
    # Clean and process the data
    # Convert time to visit to lowercase for easier comparison
    df['Best Time to visit'] = df['Best Time to visit'].str.lower()
    
    # Fill NA values
    df = df.fillna('Unknown')
    
    # Reset index and add it as a column to ensure we have an ID for each row
    df = df.reset_index()
    
    return df

# Function to get current time of day
def get_time_of_day():
    hour = datetime.now().hour
    
    if 5 <= hour < 12:
        return "morning"
    elif 12 <= hour < 16:
        return "afternoon"
    elif 16 <= hour < 20:
        return "evening"
    else:
        return "all"  # Night time or early morning

# Function to recommend places based on time and preferences
def recommend_places(time_of_day, preferences):
    df = load_data()
    
    # Filter based on time of day
    if time_of_day.lower() != "all":
        df_filtered = df[df['Best Time to visit'].str.lower().str.contains(time_of_day.lower()) | 
                         df['Best Time to visit'].str.lower().str.contains('all')]
    else:
        df_filtered = df.copy()
    
    # Apply additional filters based on preferences
    if preferences:
        if 'zone' in preferences and preferences['zone']:
            df_filtered = df_filtered[df_filtered['Zone'].str.lower() == preferences['zone'].lower()]
        
        if 'type' in preferences and preferences['type']:
            df_filtered = df_filtered[df_filtered['Type'].str.lower() == preferences['type'].lower()]
        
        if 'state' in preferences and preferences['state']:
            df_filtered = df_filtered[df_filtered['State'].str.lower() == preferences['state'].lower()]
    
    # Sort by Google rating to get the best places
    df_filtered = df_filtered.sort_values(by='Google review rating', ascending=False)
    
    # Return top recommendations
    return df_filtered.head(10).to_dict('records')

@app.route('/')
def index():
    # Get the current time of day
    time_of_day = get_time_of_day()
    
    # Get all zones, states, and types for filter dropdowns
    df = load_data()
    zones = sorted(df['Zone'].unique())
    states = sorted(df['State'].unique())
    types = sorted(df['Type'].unique())
    
    # Get default recommendations based on current time
    recommendations = recommend_places(time_of_day, {})
    
    return render_template('index.html', 
                           recommendations=recommendations, 
                           current_time=time_of_day,
                           zones=zones,
                           states=states,
                           types=types)

@app.route('/recommend', methods=['POST'])
def get_recommendations():
    # Get data from form
    time_of_day = request.form.get('time_of_day', get_time_of_day())
    
    # Get preferences
    preferences = {
        'zone': request.form.get('zone', ''),
        'state': request.form.get('state', ''),
        'type': request.form.get('type', '')
    }
    
    # Get recommendations
    recommendations = recommend_places(time_of_day, preferences)
    
    # Return the recommendations
    return jsonify(recommendations)

@app.route('/destination/<int:id>')
def destination_details(id):
    df = load_data()
    destination = df[df['index'] == id].to_dict('records')
    
    # Check if we found a destination with this ID
    if not destination:
        return render_template('error.html', message=f"Destination with ID {id} not found")
    
    return render_template('destination.html', destination=destination[0])

if __name__ == '__main__':
    app.run(debug=True)