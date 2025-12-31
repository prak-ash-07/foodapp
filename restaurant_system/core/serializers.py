from rest_framework import serializers
from .models import Table, Menu, Order, OrderItem, Bill

class TableSerializer(serializers.ModelSerializer):
    class Meta:
        model = Table
        fields = '__all__'
class MenuSerializer(serializers.ModelSerializer):
    class Meta:
        model = Menu
        fields = '__all__'
class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ['menu', 'quantity']
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = ['id', 'table', 'status', 'items', 'created_at']
        
    def create(self, validated_data):
        items_data = validated_data.pop('items')
        table = validated_data['table']
        

        # Auto occupy table
        
        table.status = 'occupied'
        table.save()

        order = Order.objects.create(**validated_data)

        for item in items_data:
            OrderItem.objects.create(order=order, **item)

        # Kitchen notification
        print(f"🔔 Kitchen notified: New order for Table {table.table_number}")

        return order
        
# class BillSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Bill
#         fields = '__all__'


class BillSerializer(serializers.ModelSerializer):
    table_number = serializers.IntegerField(source='table.table_number', read_only=True)

    class Meta:
        model = Bill
        fields = ['id', 'table', 'table_number', 'total_amount', 'tax', 'status']
