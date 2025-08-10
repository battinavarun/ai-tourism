# process_data.py
import pandas as pd
import os

# Create the necessary directory structure
def create_directories():
    directories = [
        'templates',
        'static',
        'static/css',
        'static/js',
        'static/data'
    ]
    
    for directory in directories:
        if not os.path.exists(directory):
            os.makedirs(directory)
    
    print("Directory structure created successfully.")

# Process the travel data and save it
def process_data(csv_path):
    # Read the data
    df = pd.read_csv(csv_path)
    
    # Basic cleaning
    df = df.fillna('Unknown')
    
    # Save the processed data
    output_path = os.path.join('static', 'data', 'places.csv')
    df.to_csv(output_path, index=False)
    
    print(f"Data processed and saved to {output_path}")
    
    # Print some statistics
    print(f"Total destinations: {len(df)}")
    print(f"Zones: {', '.join(df['Zone'].unique())}")
    print(f"States: {len(df['State'].unique())} unique states")
    print(f"Types: {len(df['Type'].unique())} unique types")
    print(f"Average rating: {df['Google review rating'].mean():.2f}")

if __name__ == "__main__":
    create_directories()
    
    # Process data from the original CSV
    process_data('static/data/places.csv')
    
    print("\nSetup completed successfully. Run 'app.py' to start the application.")