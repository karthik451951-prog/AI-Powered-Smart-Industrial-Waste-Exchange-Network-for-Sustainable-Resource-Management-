import os
import json
import numpy as np
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.metrics import classification_report, confusion_matrix

# Configuration
DATASET_DIR = os.path.join(os.path.dirname(__file__), '..', 'datasets', 'waste')
MODEL_DIR = os.path.join(os.path.dirname(__file__), 'model')
MODEL_PATH = os.path.join(MODEL_DIR, 'waste_classifier.keras')
LABELS_PATH = os.path.join(MODEL_DIR, 'class_labels.json')

IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 10

def build_model(num_classes):
    base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
    base_model.trainable = False  # Freeze base model

    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(128, activation='relu')(x)
    predictions = Dense(num_classes, activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=predictions)
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])
    return model

def main():
    if not os.path.exists(MODEL_DIR):
        os.makedirs(MODEL_DIR)

    train_dir = os.path.join(DATASET_DIR, 'train')
    
    if not os.path.exists(train_dir):
        print(f"Error: Dataset directory {train_dir} does not exist.")
        print("Please place the dataset inside datasets/waste/train (with subfolders for each class)")
        return

    # Data Augmentation
    datagen = ImageDataGenerator(
        rescale=1./255,
        validation_split=0.2, # Use 20% of train for validation if no separate validation dir
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        horizontal_flip=True
    )

    train_generator = datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training'
    )

    validation_generator = datagen.flow_from_directory(
        train_dir,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation'
    )

    class_indices = train_generator.class_indices
    labels = {v: k for k, v in class_indices.items()}
    
    with open(LABELS_PATH, 'w') as f:
        json.dump(labels, f)
    print(f"Saved class labels to {LABELS_PATH}")

    model = build_model(num_classes=len(labels))
    
    print("Starting training...")
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=validation_generator
    )

    model.save(MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

    # Validation Evaluation
    print("Evaluating on validation set...")
    val_loss, val_acc = model.evaluate(validation_generator)
    print(f"Validation Accuracy: {val_acc:.4f}")

    # Detailed metrics if needed for paper
    Y_pred = model.predict(validation_generator)
    y_pred = np.argmax(Y_pred, axis=1)
    print('Confusion Matrix')
    print(confusion_matrix(validation_generator.classes, y_pred))
    print('Classification Report')
    print(classification_report(validation_generator.classes, y_pred, target_names=list(class_indices.keys())))

if __name__ == "__main__":
    main()
